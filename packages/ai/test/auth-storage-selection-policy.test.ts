import { Database } from "bun:sqlite";
import { afterEach, beforeEach, describe, expect, setSystemTime, test, vi } from "bun:test";
import * as path from "node:path";
import * as vault from "@oh-my-pi/pi-ai/auth/credential-cipher";
import {
	type AuthCredential,
	type AuthCredentialSelectionPolicy,
	AuthStorage,
	type OAuthCredential,
	SqliteAuthCredentialStore,
} from "@oh-my-pi/pi-ai/auth-storage";
import * as AIError from "@oh-my-pi/pi-ai/error";
import { registerOAuthProvider, unregisterOAuthProviders } from "@oh-my-pi/pi-ai/registry/oauth";
import type { OAuthCredentials } from "@oh-my-pi/pi-ai/registry/oauth/types";
import type { CredentialRankingStrategy, UsageLimit, UsageProvider, UsageReport } from "@oh-my-pi/pi-ai/usage";
import { TempDir } from "@oh-my-pi/pi-utils";
import { withEnv } from "./helpers";

const SOURCE = "auth-storage-selection-policy-test";
const CUSTOM_PROVIDER = "unit-selection-policy";
const HOUR_MS = 60 * 60 * 1000;
const WEEK_MS = 7 * 24 * HOUR_MS;

function farExpiry(): number {
	return Date.now() + HOUR_MS;
}

function oauthCredential(label: string, overrides?: Partial<OAuthCredentials>): AuthCredential {
	return {
		type: "oauth",
		access: `access-${label}`,
		refresh: `refresh-${label}`,
		expires: farExpiry(),
		accountId: `account-${label}`,
		email: `${label}@example.com`,
		...overrides,
	};
}

function apiKeyCredential(key: string, source?: "login"): AuthCredential {
	return source ? { type: "api_key", key, source } : { type: "api_key", key };
}

function policy(
	strategy: AuthCredentialSelectionPolicy["strategy"],
	eligibleCredentialIds: readonly number[],
	policyKey = `policy-${strategy}`,
): AuthCredentialSelectionPolicy {
	return { policyKey, eligibleCredentialIds, strategy };
}

function usageLimit(usedFraction: number, resetInMs: number): UsageLimit {
	return {
		id: "unit-selection-policy:primary",
		label: "Primary Window",
		scope: { provider: CUSTOM_PROVIDER, windowId: "1h", shared: true },
		window: { id: "1h", label: "1 Hour", durationMs: HOUR_MS, resetsAt: Date.now() + resetInMs },
		amount: {
			unit: "percent",
			used: usedFraction * 100,
			limit: 100,
			remaining: Math.max(0, 100 - usedFraction * 100),
			usedFraction,
			remainingFraction: Math.max(0, 1 - usedFraction),
		},
		status: usedFraction >= 1 ? "exhausted" : "ok",
	};
}

function usageReport(accountId: string, usedFraction: number, planType = "pro"): UsageReport {
	return {
		provider: CUSTOM_PROVIDER,
		fetchedAt: Date.now(),
		limits: [usageLimit(usedFraction, WEEK_MS)],
		metadata: { accountId, email: `${accountId}@example.com`, planType },
	};
}

describe("AuthStorage credential selection policy", () => {
	let store: SqliteAuthCredentialStore;
	let storage: AuthStorage;
	const usageByAccount = new Map<string, UsageReport>();
	let fetchUsageOverride: UsageProvider["fetchUsage"] | undefined;
	const usageProvider: UsageProvider = {
		id: CUSTOM_PROVIDER,
		async fetchUsage(params, options) {
			if (fetchUsageOverride) return fetchUsageOverride(params, options);
			const accountId = params.credential.accountId;
			return accountId ? (usageByAccount.get(accountId) ?? null) : null;
		},
	};

	beforeEach(async () => {
		store = new SqliteAuthCredentialStore(new Database(":memory:"));
		const rankingStrategy: CredentialRankingStrategy = {
			findWindowLimits(report) {
				return { primary: report.limits[0] };
			},
			planGate(context) {
				if (context.modelId !== "gated-model") return undefined;
				return report => (report === null ? undefined : report.metadata?.planType === "pro");
			},
			windowDefaults: { primaryMs: HOUR_MS, secondaryMs: WEEK_MS },
		};
		storage = new AuthStorage(store, {
			usageProviderResolver: provider => (provider === CUSTOM_PROVIDER ? usageProvider : undefined),
			rankingStrategyResolver: provider => (provider === CUSTOM_PROVIDER ? rankingStrategy : undefined),
		});
		usageByAccount.clear();
		fetchUsageOverride = undefined;
		registerOAuthProvider({
			id: CUSTOM_PROVIDER,
			name: "Selection Policy Unit Provider",
			sourceId: SOURCE,
			async login() {
				return { access: "login", refresh: "login", expires: farExpiry() };
			},
			async refreshToken(credentials) {
				if (credentials.refresh === "refresh-invalid") {
					throw new Error("invalid_grant: refresh token revoked");
				}
				return credentials;
			},
			getApiKey(credentials) {
				return credentials.access;
			},
		});
	});

	afterEach(async () => {
		unregisterOAuthProviders(SOURCE);
		storage.close();
		store.close();
		usageByAccount.clear();
		fetchUsageOverride = undefined;
		vi.restoreAllMocks();
	});

	test("ordered allow-list limits OAuth and stored API-key selection and empty pools do not fall through", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("oauth-a"),
			oauthCredential("oauth-b"),
			apiKeyCredential("login-key", "login"),
			apiKeyCredential("static-key"),
		]);
		const rows = store.listAuthCredentials(CUSTOM_PROVIDER);
		const oauthA = rows[0]!.id;
		const oauthB = rows[1]!.id;
		const loginKey = rows[2]!.id;
		const staticKey = rows[3]!.id;

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "oauth-session", {
				selection: policy("failover", [oauthB, oauthA]),
			}),
		).resolves.toEqual({
			ok: true,
			credential: {
				apiKey: "access-oauth-b",
				credentialId: oauthB,
				credentialType: "oauth",
				source: "oauth",
				oauthIdentity: { accountId: "account-oauth-b" },
			},
		});

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "login-session", {
				selection: policy("failover", [loginKey]),
			}),
		).resolves.toEqual({
			ok: true,
			credential: { apiKey: "login-key", credentialId: loginKey, credentialType: "api_key", source: "api_key" },
		});

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "static-session", {
				selection: policy("failover", [staticKey]),
			}),
		).resolves.toEqual({
			ok: true,
			credential: { apiKey: "static-key", credentialId: staticKey, credentialType: "api_key", source: "api_key" },
		});

		await withEnv({ OPENAI_API_KEY: "env-key" }, async () => {
			const emptyStore = new SqliteAuthCredentialStore(new Database(":memory:"));
			const emptyStorage = new AuthStorage(emptyStore);
			try {
				emptyStorage.keys.setRuntime("openai", "runtime-key");
				emptyStorage.keys.setConfig("openai", "config-key");
				await expect(
					emptyStorage.resolveApiKeySelection("openai", "empty", {
						selection: policy("failover", []),
					}),
				).resolves.toEqual({ ok: false, reason: "no_eligible_credential" });
			} finally {
				emptyStorage.close();
				emptyStore.close();
			}
		});
	});

	test("mixed eligible pools try API keys before reporting the pool exhausted", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("oauth-first"),
			apiKeyCredential("api-second", "login"),
		]);
		const [oauthRow, apiRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!oauthRow || !apiRow) throw new Error("expected mixed rows");
		const mixed = policy("failover", [oauthRow.id, apiRow.id], "mixed-pool");

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "mixed", { selection: mixed }),
		).resolves.toMatchObject({
			ok: true,
			credential: { credentialId: oauthRow.id, credentialType: "oauth" },
		});
		await storage.limits.markReached(CUSTOM_PROVIDER, "mixed", { retryAfterMs: 30_000, selection: mixed });
		await expect(storage.resolveApiKeySelection(CUSTOM_PROVIDER, "mixed", { selection: mixed })).resolves.toEqual({
			ok: true,
			credential: { apiKey: "api-second", credentialId: apiRow.id, credentialType: "api_key", source: "api_key" },
		});
	});

	test("explicit mixed failover honors API-key-before-OAuth pool order", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("fallback"),
			apiKeyCredential("api-primary", "login"),
		]);
		const [oauthRow, apiRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!oauthRow || !apiRow) throw new Error("expected mixed rows");

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "api-first", {
				selection: policy("failover", [apiRow.id, oauthRow.id], "api-before-oauth"),
			}),
		).resolves.toEqual({
			ok: true,
			credential: { apiKey: "api-primary", credentialId: apiRow.id, credentialType: "api_key", source: "api_key" },
		});
	});

	test("explicit mixed round-robin advances across credential types and keeps session stickiness", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("oauth-rr"),
			apiKeyCredential("api-rr", "login"),
		]);
		const [oauthRow, apiRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!oauthRow || !apiRow) throw new Error("expected mixed rows");
		const mixed = policy("round-robin", [apiRow.id, oauthRow.id], "mixed-rr");

		const rrA = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "rr-a", { selection: mixed });
		const rrB = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "rr-b", { selection: mixed });
		const rrAAgain = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "rr-a", { selection: mixed });

		expect(rrA.ok && rrA.credential.credentialId).toBe(apiRow.id);
		expect(rrB.ok && rrB.credential.credentialId).toBe(oauthRow.id);
		expect(rrAAgain.ok && rrAAgain.credential.credentialId).toBe(apiRow.id);
	});

	test("explicit mixed usage-limit marks cross-type availability", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("oauth-limited"),
			apiKeyCredential("api-after-oauth", "login"),
		]);
		const [oauthRow, apiRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!oauthRow || !apiRow) throw new Error("expected mixed rows");
		const mixed = policy("failover", [oauthRow.id, apiRow.id], "mixed-usage-limit");

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "mixed-limit", { selection: mixed }),
		).resolves.toMatchObject({
			ok: true,
			credential: { credentialId: oauthRow.id, credentialType: "oauth" },
		});
		await expect(
			storage.limits.markReached(CUSTOM_PROVIDER, "mixed-limit", {
				apiKey: "access-oauth-limited",
				selection: mixed,
			}),
		).resolves.toMatchObject({ switched: true });
		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "mixed-limit", { selection: mixed }),
		).resolves.toEqual({
			ok: true,
			credential: {
				apiKey: "api-after-oauth",
				credentialId: apiRow.id,
				credentialType: "api_key",
				source: "api_key",
			},
		});
	});

	test("least-used keeps an eligible session and reranks only a new or replacement session", async () => {
		const now = Date.now();
		vi.useFakeTimers();
		setSystemTime(new Date(now));
		try {
			await storage.credentials.set(CUSTOM_PROVIDER, [
				oauthCredential("high", { accountId: "high" }),
				oauthCredential("low", { accountId: "low" }),
			]);
			const [highRow, lowRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
			if (!highRow || !lowRow) throw new Error("expected oauth rows");
			usageByAccount.set("high", usageReport("high", 0.9));
			usageByAccount.set("low", usageReport("low", 0.1));
			const leastUsed = policy("least-used", [highRow.id, lowRow.id], "least-sticky");

			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "least-a", { selection: leastUsed }),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: lowRow.id } });

			usageByAccount.set("high", usageReport("high", 0.05));
			usageByAccount.set("low", usageReport("low", 0.95));
			setSystemTime(new Date(now + 7 * 60_000));

			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "least-a", { selection: leastUsed }),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: lowRow.id } });
			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "least-b", { selection: leastUsed }),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: highRow.id } });

			await storage.limits.markReached(CUSTOM_PROVIDER, "least-a", {
				retryAfterMs: 30_000,
				selection: leastUsed,
			});
			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "least-a", { selection: leastUsed }),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: highRow.id } });
		} finally {
			setSystemTime();
			vi.useRealTimers();
		}
	});

	test("least-used falls back to unified pool order when OAuth has no usage signal", async () => {
		fetchUsageOverride = async () => null;
		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("no-usage"),
			apiKeyCredential("api-no-usage", "login"),
		]);
		const [oauthRow, apiRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!oauthRow || !apiRow) throw new Error("expected mixed rows");

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "least-api-first", {
				selection: policy("least-used", [apiRow.id, oauthRow.id], "least-no-usage-api"),
			}),
		).resolves.toEqual({
			ok: true,
			credential: { apiKey: "api-no-usage", credentialId: apiRow.id, credentialType: "api_key", source: "api_key" },
		});
		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "least-oauth-first", {
				selection: policy("least-used", [oauthRow.id, apiRow.id], "least-no-usage-oauth"),
			}),
		).resolves.toMatchObject({ ok: true, credential: { credentialId: oauthRow.id, credentialType: "oauth" } });
	});

	test("usage-limit blocking follows credential ids across an awaited reload", async () => {
		const now = Date.now();
		vi.useFakeTimers();
		setSystemTime(new Date(now));
		try {
			await storage.credentials.set(CUSTOM_PROVIDER, [
				oauthCredential("stale-a", { accountId: "stale-a" }),
				oauthCredential("stale-b", { accountId: "stale-b" }),
			]);
			const [rowA, rowB] = store.listAuthCredentials(CUSTOM_PROVIDER);
			if (!rowA || !rowB) throw new Error("expected oauth rows");
			const selected = policy("failover", [rowA.id, rowB.id], "stable-id-usage-block");
			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "stable-id", { selection: selected }),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: rowA.id } });
			setSystemTime(new Date(now + 7 * 60_000));

			const usageStarted = Promise.withResolvers<void>();
			const releaseUsage = Promise.withResolvers<void>();
			fetchUsageOverride = async params => {
				if (params.credential.accountId === "stale-a") {
					usageStarted.resolve();
					await releaseUsage.promise;
					return usageReport("stale-a", 1);
				}
				return usageReport(params.credential.accountId ?? "unknown", 0);
			};

			const markPromise = storage.limits.markReached(CUSTOM_PROVIDER, "stable-id", {
				apiKey: "access-stale-a",
				selection: selected,
			});
			await usageStarted.promise;
			store.deleteAuthCredential(rowA.id, "simulated external deletion");
			await storage.credentials.reload();
			releaseUsage.resolve();
			await markPromise;

			expect(storage.blocks.list([rowB.id])).toEqual([]);
			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "stable-id-replacement", {
					selection: policy("failover", [rowB.id], "stable-id-replacement"),
				}),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: rowB.id } });
		} finally {
			setSystemTime();
			vi.useRealTimers();
		}
	});

	test("OAuth access helpers honor selection policy credential ids", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [oauthCredential("oauth-a"), oauthCredential("oauth-b")]);
		const [firstRow, secondRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!firstRow || !secondRow) throw new Error("expected oauth rows");
		const selected = policy("failover", [secondRow.id], "oauth-helper-pool");

		const accesses = await storage.oauth.accessAll(CUSTOM_PROVIDER, { selection: selected });
		expect(accesses.map(access => access.credentialId)).toEqual([secondRow.id]);
	});

	test("omitting policy preserves legacy precedence and session stickiness", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [oauthCredential("one"), oauthCredential("two")]);
		storage.keys.setRuntime(CUSTOM_PROVIDER, "runtime-key");
		expect(await storage.getApiKey(CUSTOM_PROVIDER, "legacy-runtime")).toBe("runtime-key");
		storage.keys.removeRuntime(CUSTOM_PROVIDER);

		const first = await storage.getApiKey(CUSTOM_PROVIDER, "legacy-sticky");
		const second = await storage.getApiKey(CUSTOM_PROVIDER, "legacy-sticky");
		expect(first).toMatch(/^access-(one|two)$/);
		expect(second).toBe(first);
	});

	test("omitting policy stops at unresolved stored login API keys before env", async () => {
		await withEnv({ OPENAI_API_KEY: "env-key" }, async () => {
			const unresolvedStore = new SqliteAuthCredentialStore(new Database(":memory:"));
			const unresolvedStorage = new AuthStorage(unresolvedStore, { configValueResolver: async () => undefined });
			try {
				await unresolvedStorage.credentials.set("openai", [apiKeyCredential("missing-secret", "login")]);
				await expect(unresolvedStorage.resolveApiKeySelection("openai", "legacy")).resolves.toEqual({
					ok: false,
					reason: "no_credential",
				});
				await expect(unresolvedStorage.getApiKey("openai", "legacy")).resolves.toBeUndefined();
			} finally {
				unresolvedStorage.close();
				unresolvedStore.close();
			}
		});
	});

	test("sticky-session, round-robin, least-used, and failover apply strategy semantics within eligible rows", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("low", { accountId: "low" }),
			oauthCredential("high", { accountId: "high" }),
			oauthCredential("outside", { accountId: "outside" }),
		]);
		const [lowRow, highRow, outsideRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!lowRow || !highRow || !outsideRow) throw new Error("expected seeded rows");
		usageByAccount.set("low", usageReport("low", 0.1));
		usageByAccount.set("high", usageReport("high", 0.9));
		usageByAccount.set("outside", usageReport("outside", 0));

		const sticky = policy("sticky-session", [highRow.id, lowRow.id], "sticky-pool");
		const stickyFirst = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "sticky", { selection: sticky });
		expect(stickyFirst.ok && stickyFirst.credential.credentialId).toBeOneOf([highRow.id, lowRow.id]);
		await expect(storage.resolveApiKeySelection(CUSTOM_PROVIDER, "sticky", { selection: sticky })).resolves.toEqual(
			stickyFirst,
		);

		const rr = policy("round-robin", [highRow.id, lowRow.id], "rr-pool");
		const rrA = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "rr-a", { selection: rr });
		const rrB = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "rr-b", { selection: rr });
		expect(rrA.ok && rrA.credential.credentialId).toBe(highRow.id);
		expect(rrB.ok && rrB.credential.credentialId).toBe(lowRow.id);
		await expect(storage.resolveApiKeySelection(CUSTOM_PROVIDER, "rr-a", { selection: rr })).resolves.toEqual(rrA);

		const leastUsed = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "least-used", {
			selection: policy("least-used", [highRow.id, lowRow.id], "least-pool"),
		});
		expect(leastUsed.ok && leastUsed.credential.credentialId).toBe(lowRow.id);

		const failover = policy("failover", [highRow.id, lowRow.id], "failover-pool");
		const failoverFirst = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "failover", { selection: failover });
		expect(failoverFirst.ok && failoverFirst.credential.credentialId).toBe(highRow.id);
		const mark = await storage.limits.markReached(CUSTOM_PROVIDER, "failover", {
			retryAfterMs: 30_000,
			selection: failover,
		});
		expect(mark.switched).toBe(true);
		const failoverSecond = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "failover", { selection: failover });
		expect(failoverSecond.ok && failoverSecond.credential.credentialId).toBe(lowRow.id);
	});

	test("failover returns to the first configured stored API key after an earlier member unblocks", async () => {
		const now = Date.now();
		vi.useFakeTimers();
		setSystemTime(new Date(now));
		try {
			await storage.credentials.set(CUSTOM_PROVIDER, [
				apiKeyCredential("api-a", "login"),
				apiKeyCredential("api-b", "login"),
			]);
			const [firstRow, secondRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
			if (!firstRow || !secondRow) throw new Error("expected seeded API-key rows");
			const failover = policy("failover", [firstRow.id, secondRow.id], "api-key-failover-pool");

			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "api-failover", { selection: failover }),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: firstRow.id, apiKey: "api-a" } });
			await expect(
				storage.limits.markReached(CUSTOM_PROVIDER, "api-failover", {
					retryAfterMs: 1_000,
					selection: failover,
				}),
			).resolves.toMatchObject({ switched: true });
			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "api-failover", { selection: failover }),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: secondRow.id, apiKey: "api-b" } });

			setSystemTime(new Date(now + 1_001));

			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "api-failover", { selection: failover }),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: firstRow.id, apiKey: "api-a" } });
		} finally {
			setSystemTime();
			vi.useRealTimers();
		}
	});

	test("in-memory stickies keep the recorded credential id after reload reindexes rows", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [
			apiKeyCredential("api-a", "login"),
			apiKeyCredential("api-b", "login"),
			apiKeyCredential("api-c", "login"),
		]);
		const [firstRow, secondRow, thirdRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!firstRow || !secondRow || !thirdRow) throw new Error("expected seeded API-key rows");
		const rr = policy("round-robin", [firstRow.id, secondRow.id, thirdRow.id], "rr-reindex-pool");

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "rr-reindex", { selection: rr }),
		).resolves.toMatchObject({
			ok: true,
			credential: { credentialId: firstRow.id, apiKey: "api-a" },
		});
		await storage.limits.markReached(CUSTOM_PROVIDER, "rr-reindex", { retryAfterMs: 30_000, selection: rr });
		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "rr-reindex", { selection: rr }),
		).resolves.toMatchObject({
			ok: true,
			credential: { credentialId: secondRow.id, apiKey: "api-b" },
		});

		store.deleteAuthCredential(firstRow.id, "simulated external deletion");
		await storage.credentials.reload();

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "rr-reindex", { selection: rr }),
		).resolves.toMatchObject({
			ok: true,
			credential: { credentialId: secondRow.id, apiKey: "api-b" },
		});
	});

	test("blocked and invalid selected credentials fail over only within the eligible pool", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("first"),
			oauthCredential("second"),
			oauthCredential("outside"),
		]);
		const [firstRow, secondRow, outsideRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!firstRow || !secondRow || !outsideRow) throw new Error("expected seeded rows");
		const failover = policy("failover", [firstRow.id, secondRow.id], "blocked-pool");

		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "blocked", { selection: failover }),
		).resolves.toMatchObject({
			ok: true,
			credential: { credentialId: firstRow.id },
		});
		await storage.limits.markReached(CUSTOM_PROVIDER, "blocked", { retryAfterMs: 30_000, selection: failover });
		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "blocked", { selection: failover }),
		).resolves.toMatchObject({
			ok: true,
			credential: { credentialId: secondRow.id },
		});
		const blockedBefore = Date.now();
		const finalMark = await storage.limits.markReached(CUSTOM_PROVIDER, "blocked", {
			retryAfterMs: 45_000,
			selection: failover,
		});
		expect(finalMark.switched).toBe(false);
		const allBlocked = await storage.resolveApiKeySelection(CUSTOM_PROVIDER, "blocked", { selection: failover });
		expect(allBlocked.ok).toBe(false);
		if (allBlocked.ok) throw new Error("expected all eligible blocked");
		expect(allBlocked.reason).toBe("all_eligible_blocked");
		expect(allBlocked.retryAtMs).toBeGreaterThanOrEqual(blockedBefore + 30_000 - 5);
		expect(allBlocked.retryAtMs).toBeLessThan(Date.now() + 46_000);
		expect(
			await storage.getApiKey(CUSTOM_PROVIDER, "outside-ok", { selection: policy("failover", [outsideRow.id]) }),
		).toBe("access-outside");

		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("invalid", { refresh: "refresh-invalid", expires: Date.now() - HOUR_MS }),
			oauthCredential("valid"),
			oauthCredential("invalid-outside"),
		]);
		const [invalidRow, validRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!invalidRow || !validRow) throw new Error("expected invalid rows");
		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "invalid", {
				selection: policy("failover", [invalidRow.id, validRow.id], "invalid-pool"),
			}),
		).resolves.toMatchObject({ ok: true, credential: { credentialId: validRow.id, apiKey: "access-valid" } });
	});

	test("least-used keeps serving the lowest-usage account when an earlier OAuth login is revoked during preflight", async () => {
		await storage.credentials.set(CUSTOM_PROVIDER, [
			oauthCredential("revoked", {
				accountId: "revoked",
				refresh: "refresh-invalid",
				expires: Date.now() - HOUR_MS,
			}),
			oauthCredential("other", { accountId: "other" }),
			oauthCredential("healthy", { accountId: "healthy" }),
		]);
		const [revokedRow, otherRow, healthyRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
		if (!revokedRow || !otherRow || !healthyRow) throw new Error("expected seeded rows");
		usageByAccount.set("revoked", usageReport("revoked", 0.05));
		usageByAccount.set("other", usageReport("other", 0.9));
		usageByAccount.set("healthy", usageReport("healthy", 0.1));

		// Put `healthy` at the last index so disabling `revoked` during preflight shifts
		// `healthy`'s live pool index out of bounds of its pre-preflight snapshot index.
		const leastUsed = policy("least-used", [revokedRow.id, otherRow.id, healthyRow.id], "least-revoked-sibling");
		await expect(
			storage.resolveApiKeySelection(CUSTOM_PROVIDER, "least-revoked", { selection: leastUsed }),
		).resolves.toMatchObject({
			ok: true,
			credential: {
				credentialId: healthyRow.id,
				apiKey: "access-healthy",
				oauthIdentity: { accountId: "healthy" },
			},
		});
	});

	test("plan-gated failover target mode handles a non-zero-ranked session sticky after filtering", async () => {
		const now = Date.now();
		vi.useFakeTimers();
		setSystemTime(new Date(now));
		try {
			await storage.credentials.set(CUSTOM_PROVIDER, [
				oauthCredential("primary", { accountId: "primary" }),
				oauthCredential("secondary", { accountId: "secondary" }),
			]);
			const [primaryRow, secondaryRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
			if (!primaryRow || !secondaryRow) throw new Error("expected seeded rows");
			usageByAccount.set("primary", usageReport("primary", 0.1, "pro"));
			usageByAccount.set("secondary", usageReport("secondary", 0.9, "pro"));
			const failover = policy("failover", [primaryRow.id, secondaryRow.id], "plan-target-pool");

			// Pin the session onto secondaryRow while primaryRow is blocked.
			await storage.limits.markReached(CUSTOM_PROVIDER, "plan-target", {
				credentialId: primaryRow.id,
				retryAfterMs: 1_000,
				selection: failover,
			});
			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "plan-target", {
					modelId: "gated-model",
					selection: failover,
				}),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: secondaryRow.id } });

			// Once primaryRow unblocks, failover targets primaryRow while the session sticky
			// is ranked at index 1 in the unfiltered candidate list; target filtering leaves 1 item.
			setSystemTime(new Date(now + 1_001));
			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "plan-target", {
					modelId: "gated-model",
					selection: failover,
				}),
			).resolves.toMatchObject({
				ok: true,
				credential: { credentialId: primaryRow.id, apiKey: "access-primary" },
			});
		} finally {
			setSystemTime();
			vi.useRealTimers();
		}
	});

	test("plan-gated least-used live-usage mode does not crash or promote the wrong sibling after filtering", async () => {
		const now = Date.now();
		vi.useFakeTimers();
		setSystemTime(new Date(now));
		try {
			await storage.credentials.set(CUSTOM_PROVIDER, [
				oauthCredential("revoked", {
					accountId: "revoked",
					refresh: "refresh-invalid",
					expires: now - HOUR_MS,
				}),
				oauthCredential("best", { accountId: "best" }),
				oauthCredential("mid", { accountId: "mid" }),
				oauthCredential("high", { accountId: "high" }),
				oauthCredential("sticky-free", { accountId: "sticky-free" }),
			]);
			const [revokedRow, bestRow, midRow, highRow, stickyFreeRow] = store.listAuthCredentials(CUSTOM_PROVIDER);
			if (!revokedRow || !bestRow || !midRow || !highRow || !stickyFreeRow) {
				throw new Error("expected seeded rows");
			}
			const leastUsed = policy(
				"least-used",
				[revokedRow.id, bestRow.id, midRow.id, highRow.id, stickyFreeRow.id],
				"plan-live-usage-pool",
			);

			// First establish a session sticky on stickyFreeRow on an ungated model.
			usageByAccount.set("revoked", usageReport("revoked", 0.9, "pro"));
			usageByAccount.set("best", usageReport("best", 0.8, "pro"));
			usageByAccount.set("mid", usageReport("mid", 0.7, "pro"));
			usageByAccount.set("high", usageReport("high", 0.6, "pro"));
			usageByAccount.set("sticky-free", usageReport("sticky-free", 0.01, "free"));
			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "plan-live", { selection: leastUsed }),
			).resolves.toMatchObject({ ok: true, credential: { credentialId: stickyFreeRow.id } });

			// Switch to the plan-gated model with fresh usage: stickyFreeRow fails target mode
			// because of its plan, then live-usage filters out stickyFreeRow and revokedRow
			// (leaving 3 pro candidates while pre-filter sessionPreferredCandidate was >= 3).
			usageByAccount.set("revoked", usageReport("revoked", 0.05, "pro"));
			usageByAccount.set("best", usageReport("best", 0.1, "pro"));
			usageByAccount.set("mid", usageReport("mid", 0.5, "pro"));
			usageByAccount.set("high", usageReport("high", 0.85, "pro"));
			usageByAccount.set("sticky-free", usageReport("sticky-free", 0.9, "free"));
			setSystemTime(new Date(now + 7 * 60_000));

			await expect(
				storage.resolveApiKeySelection(CUSTOM_PROVIDER, "plan-live", {
					modelId: "gated-model",
					selection: leastUsed,
				}),
			).resolves.toMatchObject({
				ok: true,
				credential: { credentialId: bestRow.id, apiKey: "access-best" },
			});
		} finally {
			setSystemTime();
			vi.useRealTimers();
		}
	});
});

describe("AuthStorage sealed credentials with explicit selection policy", () => {
	let dir: TempDir;
	let dbPath: string;
	let auth: AuthStorage | undefined;
	let nowMs: number;
	const cipher = new vault.CredentialCipher(new Uint8Array(32).fill(7));
	const foreignCipher = new vault.CredentialCipher(new Uint8Array(32).fill(9));

	const sealedBase: OAuthCredential = {
		type: "oauth",
		access: "access-sealed-initial",
		refresh: "refresh-sealed-initial",
		expires: Date.now() + HOUR_MS,
		accountId: "account-sealed",
		email: "sealed@example.com",
	};
	const sealedRefreshed: OAuthCredential = {
		...sealedBase,
		access: "access-sealed-refreshed",
		refresh: "refresh-sealed-refreshed",
	};

	/** Opens a store while the vault is locked, seeds a row, then lets a peer encrypt/seal it. */
	async function seedAndSealByPeer(): Promise<number> {
		const sessionStore = await SqliteAuthCredentialStore.open(dbPath, { encrypt: true });
		auth = new AuthStorage(sessionStore);
		await auth.credentials.set(CUSTOM_PROVIDER, [{ ...sealedBase, expires: nowMs + HOUR_MS }]);
		const rowId = sessionStore.listAuthCredentials(CUSTOM_PROVIDER)[0]!.id;
		const peer = new SqliteAuthCredentialStore(new Database(dbPath), { cipher, encrypt: true });
		peer.updateAuthCredential(rowId, { ...sealedRefreshed, expires: nowMs + HOUR_MS });
		peer.close();
		return rowId;
	}

	beforeEach(() => {
		dir = TempDir.createSync("pi-auth-selection-sealed-");
		dbPath = path.join(dir.path(), "agent.db");
		nowMs = Date.now();
		vi.spyOn(Date, "now").mockImplementation(() => nowMs);
		registerOAuthProvider({
			id: CUSTOM_PROVIDER,
			name: "Selection Policy Sealed Provider",
			sourceId: SOURCE,
			async login() {
				return { access: "login", refresh: "login", expires: nowMs + HOUR_MS };
			},
			async refreshToken(credentials) {
				return credentials;
			},
			getApiKey(credentials) {
				return credentials.access;
			},
		});
	});

	afterEach(() => {
		unregisterOAuthProviders(SOURCE);
		auth?.close();
		auth = undefined;
		vi.restoreAllMocks();
		dir.removeSync();
	});

	test("locked vault rejects with SealedCredentialError, keys.get returns undefined, empty allowlist returns no_eligible_credential, and unlocking recovers", async () => {
		const load = vi.spyOn(vault, "loadCredentialCipher").mockResolvedValue(undefined);
		const rowId = await seedAndSealByPeer();
		const selected = policy("failover", [rowId], "sealed-pool");

		// Empty allowlist must neither prompt the vault nor throw SealedCredentialError.
		load.mockClear();
		await expect(
			auth!.resolveApiKeySelection(CUSTOM_PROVIDER, "empty-sealed", {
				selection: policy("failover", [], "empty-sealed-pool"),
			}),
		).resolves.toEqual({ ok: false, reason: "no_eligible_credential" });
		expect(load).not.toHaveBeenCalled();

		const selErr = await auth!
			.resolveApiKeySelection(CUSTOM_PROVIDER, "locked", { selection: selected })
			.catch((caught: unknown) => caught);
		expect(selErr).toBeInstanceOf(AIError.SealedCredentialError);

		const reqErr = await auth!.keys
			.getWithCredential(CUSTOM_PROVIDER, "locked", { selection: selected })
			.catch((caught: unknown) => caught);
		expect(reqErr).toBeInstanceOf(AIError.SealedCredentialError);

		expect(await auth!.keys.get(CUSTOM_PROVIDER, "locked", { selection: selected })).toBeUndefined();

		// Unlocking the vault recovers and serves the peer-sealed refreshed token.
		load.mockResolvedValue(cipher);
		nowMs += 60_000;
		await expect(auth!.resolveApiKeySelection(CUSTOM_PROVIDER, "unlocked", { selection: selected })).resolves.toEqual(
			{
				ok: true,
				credential: {
					apiKey: "access-sealed-refreshed",
					credentialId: rowId,
					credentialType: "oauth",
					source: "oauth",
					oauthIdentity: { accountId: "account-sealed" },
				},
			},
		);
	});

	test("foreign vault key rejects explicit selection with SealedCredentialError", async () => {
		const load = vi.spyOn(vault, "loadCredentialCipher").mockResolvedValue(undefined);
		const rowId = await seedAndSealByPeer();
		load.mockResolvedValue(foreignCipher);

		const err = await auth!
			.resolveApiKeySelection(CUSTOM_PROVIDER, "foreign", {
				selection: policy("failover", [rowId], "foreign-sealed-pool"),
			})
			.catch((caught: unknown) => caught);
		expect(err).toBeInstanceOf(AIError.SealedCredentialError);
	});

	test("blocked openable sibling alongside a sealed row still reports all_eligible_blocked", async () => {
		vi.spyOn(vault, "loadCredentialCipher").mockResolvedValue(undefined);
		const sessionStore = await SqliteAuthCredentialStore.open(dbPath, { encrypt: true });
		auth = new AuthStorage(sessionStore);
		await auth.credentials.set(CUSTOM_PROVIDER, [
			{ ...sealedBase, expires: nowMs + HOUR_MS },
			apiKeyCredential("openable-key", "login"),
		]);
		const [oauthRow, apiRow] = sessionStore.listAuthCredentials(CUSTOM_PROVIDER);
		if (!oauthRow || !apiRow) throw new Error("expected both rows");
		const peer = new SqliteAuthCredentialStore(new Database(dbPath), { cipher, encrypt: true });
		peer.updateAuthCredential(oauthRow.id, { ...sealedRefreshed, expires: nowMs + HOUR_MS });
		peer.close();

		const mixed = policy("failover", [oauthRow.id, apiRow.id], "sealed-plus-blocked-api");
		await auth.limits.markReached(CUSTOM_PROVIDER, "mixed-sealed", {
			credentialId: apiRow.id,
			retryAfterMs: 30_000,
			selection: mixed,
		});
		const result = await auth.resolveApiKeySelection(CUSTOM_PROVIDER, "mixed-sealed", { selection: mixed });
		expect(result.ok).toBe(false);
		if (result.ok) throw new Error("expected all_eligible_blocked");
		expect(result.reason).toBe("all_eligible_blocked");
		expect(result.retryAtMs).toBeGreaterThan(nowMs);
	});
});
