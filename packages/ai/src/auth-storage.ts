/**
 * Credential storage for API keys and OAuth tokens.
 *
 * {@link AuthStorage} composes the credential modules under `./auth/` over one
 * {@link AuthCredentialStore} and exposes them as namespaces:
 * - `credentials` — stored rows, reload/poll, change and disable events, broker snapshot
 * - `keys` — the provider auth cascade (runtime → config → OAuth → login key → env → stored key)
 * - `oauth` — login, per-account access resolution, account listings, refresh
 * - `sessions` — session → account pins
 * - `usage` — usage reports, header ingestion, history
 * - `health` — model pool health and per-credential auth probes
 * - `limits` — usage-limit marking and credential rotation
 * - `resets` — saved rate-limit resets
 * - `blocks` — persisted rate-limit blocks (auth-broker server seam)
 *
 * Fork additions stay flat on this class (they have no upstream namespace):
 * per-provider default-account/priority pinning with its account-selection
 * journal and fallover notices (`pins`), and the credential-pool selection
 * policy (`keys.resolveApiKeySelection`) for servers that grant account pools.
 * The namespaces come from an {@link AuthStorageBackend}. The default backend
 * composes the modules over a local store; constructing an `AuthStorage` over
 * another backend is the cross-thread seam (a worker thread's instance forwards
 * every namespace call to the main thread's, so pins, restrictions, refresh
 * single-flight, round-robin, and block/usage caches stay single-owner).
 *
 * @example
 * const auth = await AuthStorage.create(getAgentDbPath());
 * await auth.credentials.reload();
 * const apiKey = await auth.keys.get("anthropic", sessionId, { modelId });
 */
import { logger } from "@oh-my-pi/pi-utils";
import type { AuthAccountPolicyConfig } from "./auth-broker/discover";
import { SessionAffinity, type SessionRestrictions } from "./auth/affinity";
import { BlockStoreHealth, CredentialBlocks } from "./auth/blocks";
import { KeyCascade, KeyOverrides } from "./auth/cascade";
import { CredentialHealth } from "./auth/health";
import { OAuthAccounts } from "./auth/oauth";
import { AccountPins } from "./auth/pins";
import { AccountPolicies } from "./auth/policy";
import { CredentialPool } from "./auth/pool";
import { OAuthRefresher } from "./auth/refresh";
import { ResetCredits } from "./auth/resets";
import { RateLimits } from "./auth/rotation";
import { CredentialSelector } from "./auth/select";
import { CredentialSources, SourcedCredentialStore } from "./auth/sources";
import { SqliteAuthCredentialStore } from "./auth/sqlite-credential-store";
import type { AuthCredentialStore } from "./auth/store";
import type {
	AccountSelectionEvent,
	AuthApiKeyOptions,
	AuthApiKeySelectionResult,
	AuthCredential,
	AuthStorageOptions,
	BlocksApi,
	CredentialsApi,
	DefaultAccountFallover,
	HealthApi,
	KeysApi,
	LimitsApi,
	OAuthAccountIdentity,
	OAuthApi,
	ResetsApi,
	SessionsApi,
	UsageApi,
} from "./auth/types";
import { UsageService } from "./auth/usage";
import { DEFAULT_USAGE_REQUEST_TIMEOUT_MS, UsageCache } from "./auth/usage-cache";
import type { UsageLogger } from "./usage";
import { defaultRankingStrategy, defaultUsageProvider } from "./usage/registry";

export { OAUTH_ORG_POLICY_BLOCK_SCOPE } from "./auth/blocks";
export {
	CredentialRekeyError,
	isSameOAuthAccount,
	isSqliteBusyError,
	isSqliteCorruptionError,
	matchesReplacementCredential,
	resolveCredentialIdentityKey,
	SqliteAuthCredentialStore,
} from "./auth/sqlite-credential-store";
export * from "./auth/store";
export * from "./auth/types";
export * from "./auth/selection";

/** Store-bound credential modules; rebuilt as a unit by {@link AuthStorage.replaceStore}. */
interface AuthStorageModules {
	pool: CredentialPool;
	refresher: OAuthRefresher;
	keys: KeyCascade;
	oauth: OAuthAccounts;
	sessions: SessionAffinity;
	usage: UsageService;
	health: CredentialHealth;
	limits: RateLimits;
	resets: ResetCredits;
	blocks: CredentialBlocks;
	/** Fork: default-account/priority pins, resolved against this store's rows. */
	pins: AccountPins;
}

/**
 * Everything an {@link AuthStorage} delegates to: the namespaces plus store
 * lifecycle. The local backend composes the `./auth/` modules over an
 * {@link AuthCredentialStore}. Any other implementation passed to the
 * {@link AuthStorage} constructor is the cross-thread seam: e.g. a worker
 * thread's backend forwards every call to the main thread's `AuthStorage`.
 *
 * Namespace getters may return a different object after
 * {@link AuthStorageBackend.replaceStore}; callers re-read them per use.
 */
export interface AuthStorageBackend {
	/** Stored credential rows, change/disable events, broker snapshot. */
	readonly credentials: CredentialsApi;
	/** Provider auth cascade and key overrides. */
	readonly keys: KeysApi;
	/** OAuth login, account access, listings, refresh. */
	readonly oauth: OAuthApi;
	/** Session → account pins and restrictions. */
	readonly sessions: SessionsApi;
	/** Usage reports, header ingestion, history. */
	readonly usage: UsageApi;
	/** Model pool health and per-credential probes. */
	readonly health: HealthApi;
	/** Usage-limit marking and credential rotation. */
	readonly limits: LimitsApi;
	/** Saved rate-limit resets. */
	readonly resets: ResetsApi;
	/** Persisted rate-limit blocks (auth-broker server seam). */
	readonly blocks: BlocksApi;
	/** See {@link AuthStorage.setAccountPolicies}. */
	setAccountPolicies(config: AuthAccountPolicyConfig): void;
	/** Fork: see {@link AuthStorage.getDefaultAccountSelector}. */
	getDefaultAccountSelector(provider: string): string | undefined;
	/** Fork: see {@link AuthStorage.getDefaultAccountCredentialId}. */
	getDefaultAccountCredentialId(provider: string): number | undefined;
	/** Fork: see {@link AuthStorage.getDefaultAccountIdentity}. */
	getDefaultAccountIdentity(provider: string): OAuthAccountIdentity | undefined;
	/** Fork: see {@link AuthStorage.setDefaultAccountSelector}. */
	setDefaultAccountSelector(provider: string, selector: string | undefined): void;
	/** Fork: see {@link AuthStorage.getAccountPrioritySelectors}. */
	getAccountPrioritySelectors(provider: string): readonly string[];
	/** Fork: see {@link AuthStorage.getAccountPriorityCredentialIds}. */
	getAccountPriorityCredentialIds(provider: string): readonly number[];
	/** Fork: see {@link AuthStorage.describeAccountSelector}. */
	describeAccountSelector(provider: string, credentialId: number): string | undefined;
	/** Fork: see {@link AuthStorage.setAccountPrioritySelectors}. */
	setAccountPrioritySelectors(provider: string, selectors: readonly string[] | undefined): void;
	/** Fork: see {@link AuthStorage.consumeDefaultAccountFallover}. */
	consumeDefaultAccountFallover(provider: string, sessionId: string): DefaultAccountFallover | undefined;
	/** Fork: see {@link AuthStorage.listAccountSelectionEvents}. */
	listAccountSelectionEvents(options?: {
		provider?: string;
		sessionId?: string;
		limit?: number;
	}): readonly AccountSelectionEvent[];
	/** See {@link AuthStorage.replaceStore}. */
	replaceStore(store: AuthCredentialStore, options?: { sourceLabel?: string }): Promise<void>;
	/** See {@link AuthStorage.close}. */
	close(): void;
}

/** A backend has lifecycle methods no credential store declares. */
function isAuthStorageBackend(source: AuthCredentialStore | AuthStorageBackend): source is AuthStorageBackend {
	return (
		typeof Reflect.get(source, "setAccountPolicies") === "function" &&
		typeof Reflect.get(source, "replaceStore") === "function"
	);
}

/**
 * Credential management over an {@link AuthCredentialStore}: multi-account
 * selection with usage-aware ranking, rate-limit blocks, OAuth refresh, and
 * usage reporting. See the module doc for the namespace layout.
 *
 * Namespaces resolve against the current store on every access, so holders of
 * this instance follow {@link AuthStorage.replaceStore} without re-wiring.
 */
export class AuthStorage {
	readonly #backend: AuthStorageBackend;

	/** Serve every namespace from `backend` (cross-thread seam; see {@link AuthStorageBackend}). */
	constructor(backend: AuthStorageBackend);
	/** Compose the credential modules over `store` (the local, single-process path). */
	constructor(store: AuthCredentialStore, options?: AuthStorageOptions);
	constructor(source: AuthCredentialStore | AuthStorageBackend, options: AuthStorageOptions = {}) {
		this.#backend = isAuthStorageBackend(source) ? source : new LocalAuthStorageBackend(source, options);
	}

	/** Stored credential rows, change/disable events, broker snapshot. */
	get credentials(): CredentialsApi {
		return this.#backend.credentials;
	}
	/** Provider auth cascade and key overrides. */
	get keys(): KeysApi {
		return this.#backend.keys;
	}
	/** OAuth login, account access, listings, refresh. */
	get oauth(): OAuthApi {
		return this.#backend.oauth;
	}
	/** Session → account pins. */
	get sessions(): SessionsApi {
		return this.#backend.sessions;
	}
	/** Usage reports, header ingestion, history. */
	get usage(): UsageApi {
		return this.#backend.usage;
	}
	/** Model pool health and per-credential probes. */
	get health(): HealthApi {
		return this.#backend.health;
	}
	/** Usage-limit marking and credential rotation. */
	get limits(): LimitsApi {
		return this.#backend.limits;
	}
	/** Saved rate-limit resets. */
	get resets(): ResetsApi {
		return this.#backend.resets;
	}
	/** Persisted rate-limit blocks (auth-broker server seam). */
	get blocks(): BlocksApi {
		return this.#backend.blocks;
	}

	/**
	 * Apply new account routing policy (live `auth.accountPolicies` /
	 * `retry.usageReservePct` change). Throws a configuration error, leaving the
	 * active policy untouched, when a policy is malformed, a selector matches
	 * several stored OAuth accounts, or two policies claim the same account; a
	 * policy naming an absent account stays inactive and logs a warning.
	 */
	setAccountPolicies(config: AuthAccountPolicyConfig): void {
		this.#backend.setAccountPolicies(config);
	}

	/**
	 * Swap the backing credential store in place (live `auth.broker.url` change).
	 * Loads `store` into fresh store-bound state — pins, blocks, and usage caches are
	 * keyed by the old store's row ids — then retires the previous store like
	 * {@link AuthStorage.close}. Runtime key overrides, account policies, session
	 * account restrictions, usage-provider overrides, credential sources, and credential event
	 * subscribers carry over. On a load failure
	 * `store` is closed and the current store stays active.
	 */
	replaceStore(store: AuthCredentialStore, options: { sourceLabel?: string } = {}): Promise<void> {
		return this.#backend.replaceStore(store, options);
	}

	/** Open the SQLite store at `dbPath` and wrap it (standalone use, e.g. the pi-ai CLI). */
	static async create(dbPath: string, options: AuthStorageOptions = {}): Promise<AuthStorage> {
		const store = await SqliteAuthCredentialStore.open(dbPath);
		return new AuthStorage(store, options);
	}

	/**
	 * Close the underlying credential store; the instance must not be reused.
	 * New OAuth refreshes are refused at once; a token exchange already under way
	 * keeps the store open until it has saved the rotated token.
	 */
	close(): void {
		this.#backend.close();
	}

	// ── Fork feature: credential-pool selection policy ──────────────────────

	/**
	 * Resolve a bearer together with the durable row and cascade leg that
	 * supplied it. With {@link AuthApiKeyOptions.selection} the walk stays
	 * inside the granted pool and reports exhaustion instead of falling
	 * through the cascade.
	 */
	resolveApiKeySelection(
		provider: string,
		sessionId?: string,
		options?: AuthApiKeyOptions,
	): Promise<AuthApiKeySelectionResult> {
		return this.keys.resolveApiKeySelection(provider, sessionId, options);
	}

	// ── Fork feature: per-provider account pins ─────────────────────────────

	/** Configured default-account selector for `provider`, verbatim, or undefined. */
	getDefaultAccountSelector(provider: string): string | undefined {
		return this.#backend.getDefaultAccountSelector(provider);
	}

	/** Durable credential id the configured default resolves to, or undefined. */
	getDefaultAccountCredentialId(provider: string): number | undefined {
		return this.#backend.getDefaultAccountCredentialId(provider);
	}

	/** Identity of the configured default OAuth account, for display. Undefined for api_key rows. */
	getDefaultAccountIdentity(provider: string): OAuthAccountIdentity | undefined {
		return this.#backend.getDefaultAccountIdentity(provider);
	}

	/**
	 * Replace the in-memory default selector so a `/account default` change
	 * takes effect without restarting. Passing `undefined` clears it. Sessions
	 * already bound to another account — the primary and every advisor
	 * provider-session — release their sticky so the new pin serves the next
	 * request instead of taking effect only on restart.
	 */
	setDefaultAccountSelector(provider: string, selector: string | undefined): void {
		this.#backend.setDefaultAccountSelector(provider, selector);
	}

	/** Configured `providers.accountPriority` selectors for `provider`, in order. */
	getAccountPrioritySelectors(provider: string): readonly string[] {
		return this.#backend.getAccountPrioritySelectors(provider);
	}

	/** Durable credential ids the configured priority list resolves to, in order. */
	getAccountPriorityCredentialIds(provider: string): readonly number[] {
		return this.#backend.getAccountPriorityCredentialIds(provider);
	}

	/**
	 * Selector string that resolves to exactly `credentialId` for `provider`:
	 * the most portable unique identity, else the durable `#<credentialId>` form.
	 */
	describeAccountSelector(provider: string, credentialId: number): string | undefined {
		return this.#backend.describeAccountSelector(provider, credentialId);
	}

	/**
	 * Replace the in-memory account priority order so an `/account priority`
	 * change takes effect without restarting. Passing `undefined` (or an empty
	 * list) clears it, which also unpins the head-derived default. Like
	 * {@link AuthStorage.setDefaultAccountSelector}, bound sessions release
	 * their sticky so the new order applies to the next request.
	 */
	setAccountPrioritySelectors(provider: string, selectors: readonly string[] | undefined): void {
		this.#backend.setAccountPrioritySelectors(provider, selectors);
	}

	/** Take the pending fallover notice for `(provider, sessionId)`, if any. Consumes it. */
	consumeDefaultAccountFallover(provider: string, sessionId: string): DefaultAccountFallover | undefined {
		return this.#backend.consumeDefaultAccountFallover(provider, sessionId);
	}

	/**
	 * Account-selection journal for this process, oldest first: which account
	 * started serving a session, and why. Powers `/account`'s session log.
	 */
	listAccountSelectionEvents(options?: {
		provider?: string;
		sessionId?: string;
		limit?: number;
	}): readonly AccountSelectionEvent[] {
		return this.#backend.listAccountSelectionEvents(options);
	}

	/**
	 * Legacy redirect for callers of the pre-namespace flat API (e.g. repo scripts).
	 * @deprecated Use {@link AuthStorage.keys}`.get`.
	 */
	getApiKey(provider: string, sessionId?: string, options?: AuthApiKeyOptions): Promise<string | undefined> {
		return this.keys.get(provider, sessionId, options);
	}

	/**
	 * Legacy redirect for callers of the pre-namespace flat API (e.g. repo scripts).
	 * @deprecated Use {@link AuthStorage.credentials}`.reload`.
	 */
	reload(): Promise<void> {
		return this.credentials.reload();
	}
}

/** The single-process backend: credential modules composed over one store. */
class LocalAuthStorageBackend implements AuthStorageBackend {
	readonly #options: AuthStorageOptions;
	readonly #overrides: KeyOverrides;
	readonly #policies: AccountPolicies;
	readonly #restrictions: SessionRestrictions = new Map();
	readonly #sources = new CredentialSources();
	#modules: AuthStorageModules;

	constructor(store: AuthCredentialStore, options: AuthStorageOptions) {
		this.#options = options;
		this.#overrides = new KeyOverrides(options.configValueResolver);
		this.#policies = new AccountPolicies(options.accountPolicies ?? [], options.defaultReservePct);
		this.#modules = this.#compose(store, options.sourceLabel);
		if (options.onCredentialDisabled) this.#modules.pool.onDisabled(options.onCredentialDisabled);
		// Lent logins change without any store write; re-read the pool so selection and listeners see them.
		this.#sources.onChange(() => {
			this.#modules.pool.reload().catch(error => {
				logger.warn("Reloading credentials after a credential source changed failed", { error: String(error) });
			});
		});
	}

	get credentials(): CredentialsApi {
		return this.#modules.pool;
	}
	get keys(): KeysApi {
		return this.#modules.keys;
	}
	get oauth(): OAuthApi {
		return this.#modules.oauth;
	}
	get sessions(): SessionsApi {
		return this.#modules.sessions;
	}
	get usage(): UsageApi {
		return this.#modules.usage;
	}
	get health(): HealthApi {
		return this.#modules.health;
	}
	get limits(): LimitsApi {
		return this.#modules.limits;
	}
	get resets(): ResetsApi {
		return this.#modules.resets;
	}
	get blocks(): BlocksApi {
		return this.#modules.blocks;
	}

	setAccountPolicies(config: AuthAccountPolicyConfig): void {
		const pool = this.#modules.pool;
		const stored = new Map<string, AuthCredential[]>();
		for (const provider of pool.providers()) stored.set(provider, pool.credentials(provider));
		this.#policies.replace(config.accountPolicies, config.defaultReservePct, stored);
	}

	async replaceStore(store: AuthCredentialStore, options: { sourceLabel?: string } = {}): Promise<void> {
		const next = this.#compose(store, options.sourceLabel ?? this.#options.sourceLabel);
		try {
			await next.pool.reload();
		} catch (error) {
			next.pool.close();
			throw error;
		}
		const previous = this.#modules;
		next.pool.adoptSubscribers(previous.pool);
		next.usage.adoptRegistrations(previous.usage);
		next.pins.adoptSelectors(previous.pins);
		this.#modules = next;
		retire(previous);
		next.pool.bump("store-replaced");
	}

	#compose(base: AuthCredentialStore, sourceLabel: string | undefined): AuthStorageModules {
		const options = this.#options;
		const overrides = this.#overrides;
		const policies = this.#policies;
		const sources = this.#sources;
		const store = new SourcedCredentialStore(base, sources);
		const blockHealth = new BlockStoreHealth(sourceLabel);
		const strategies = options.rankingStrategyResolver ?? defaultRankingStrategy;
		const pool = new CredentialPool(store, {
			policies,
			blockHealth,
			sources,
			onReset: provider => {
				selector.resetRoundRobin(provider);
				affinity.clearProvider(provider);
				pins.forgetProvider(provider);
			},
		});
		const usageProviders = options.usageProviderResolver ?? defaultUsageProvider;
		// Key reports by the effective provider (runtime extension override first), so an
		// override's `cacheVersion` separates its rows from other processes sharing the store.
		const usageCache: UsageCache = new UsageCache(store, pool, provider => usage.providerFor(provider));
		const blocks = new CredentialBlocks({ store, pool, health: blockHealth, usageCache, strategies });
		const refresher = new OAuthRefresher({
			store,
			pool,
			blocks,
			override: options.refreshOAuthCredential,
			overrideMints: options.refreshOAuthCredentialMints,
		});
		const pins = new AccountPins(pool, blocks, options.defaultAccounts, options.accountPriorities);
		const affinity = new SessionAffinity(store, pool, overrides, this.#restrictions, pins);
		const usage: UsageService = new UsageService({
			store,
			pool,
			overrides,
			refresher,
			cache: usageCache,
			blocks,
			affinity,
			strategies,
			usageProviders,
			fetch: options.usageFetch ?? fetch,
			requestTimeoutMs: options.usageRequestTimeoutMs ?? DEFAULT_USAGE_REQUEST_TIMEOUT_MS,
			requestKey: provider => keys.peek(provider),
			logger:
				options.usageLogger ??
				({
					debug: (message, meta) => logger.debug(message, meta),
					warn: (message, meta) => logger.warn(message, meta),
				} satisfies UsageLogger),
		});
		const selector = new CredentialSelector({
			store,
			pool,
			policies,
			pins,
			blocks,
			affinity,
			usage,
			refresher,
			overrides,
			strategies,
		});
		const limits = new RateLimits({ store, pool, overrides, blocks, affinity, usage, strategies });
		const keys = new KeyCascade({
			pool,
			overrides,
			selector,
			blocks,
			affinity,
			pins,
			rotate: (provider, sessionId, rotateOptions) => limits.rotate(provider, sessionId, rotateOptions),
			learnBillingMode: (provider, resolved) => {
				if (options.copilotBillingProbe !== false) void usage.learnCopilotBillingMode(provider, resolved);
			},
			sourceLabel,
		});
		const oauth = new OAuthAccounts({ pool, blocks, overrides, policies, selector, affinity, refresher });

		return {
			pool,
			refresher,
			keys,
			oauth,
			sessions: affinity,
			usage,
			health: new CredentialHealth({
				store,
				pool,
				keys,
				policies,
				blocks,
				affinity,
				usage,
				refresher,
				overrides,
				strategies,
			}),
			limits,
			resets: new ResetCredits({ store, pool, oauth, usage, usageCache, blocks }),
			blocks,
			pins,
		};
	}

	close(): void {
		this.#sources.close();
		retire(this.#modules);
	}

	// ── Fork feature: per-provider account pins ─────────────────────────────

	/** Configured default-account selector for `provider`, verbatim, or undefined. */
	getDefaultAccountSelector(provider: string): string | undefined {
		return this.#modules.pins.getDefaultAccountSelector(provider);
	}

	/** Durable credential id the configured default resolves to, or undefined. */
	getDefaultAccountCredentialId(provider: string): number | undefined {
		return this.#modules.pins.getDefaultAccountCredentialId(provider);
	}

	/** Identity of the configured default OAuth account, for display. Undefined for api_key rows. */
	getDefaultAccountIdentity(provider: string): OAuthAccountIdentity | undefined {
		return this.#modules.pins.getDefaultAccountIdentity(provider);
	}

	/**
	 * Replace the in-memory default selector so a `/account default` change
	 * takes effect without restarting. Passing `undefined` clears it. Sessions
	 * already bound to another account — the primary and every advisor
	 * provider-session — release their sticky so the new pin serves the next
	 * request instead of taking effect only on restart.
	 */
	setDefaultAccountSelector(provider: string, selector: string | undefined): void {
		const { pins, sessions } = this.#modules;
		if (pins.setDefaultAccountSelector(provider, selector)) {
			sessions.clearProvider(provider);
		}
	}

	/** Configured `providers.accountPriority` selectors for `provider`, in order. */
	getAccountPrioritySelectors(provider: string): readonly string[] {
		return this.#modules.pins.getAccountPrioritySelectors(provider);
	}

	/** Durable credential ids the configured priority list resolves to, in order. */
	getAccountPriorityCredentialIds(provider: string): readonly number[] {
		return this.#modules.pins.getAccountPriorityCredentialIds(provider);
	}

	/**
	 * Selector string that resolves to exactly `credentialId` for `provider`:
	 * the most portable unique identity, else the durable `#<credentialId>` form.
	 */
	describeAccountSelector(provider: string, credentialId: number): string | undefined {
		return this.#modules.pins.describeAccountSelector(provider, credentialId);
	}

	/**
	 * Replace the in-memory account priority order so an `/account priority`
	 * change takes effect without restarting. Passing `undefined` (or an empty
	 * list) clears it, which also unpins the head-derived default. Like
	 * {@link AuthStorage.setDefaultAccountSelector}, bound sessions release
	 * their sticky so the new order applies to the next request.
	 */
	setAccountPrioritySelectors(provider: string, selectors: readonly string[] | undefined): void {
		const { pins, sessions } = this.#modules;
		if (pins.setAccountPrioritySelectors(provider, selectors)) {
			sessions.clearProvider(provider);
		}
	}

	/** Take the pending fallover notice for `(provider, sessionId)`, if any. Consumes it. */
	consumeDefaultAccountFallover(provider: string, sessionId: string): DefaultAccountFallover | undefined {
		return this.#modules.pins.consumeDefaultAccountFallover(provider, sessionId);
	}

	/**
	 * Account-selection journal for this process, oldest first: which account
	 * started serving a session, and why. Powers `/account`'s session log.
	 */
	listAccountSelectionEvents(options?: {
		provider?: string;
		sessionId?: string;
		limit?: number;
	}): readonly AccountSelectionEvent[] {
		return this.#modules.pins.listAccountSelectionEvents(options);
	}
}

/** Stop store-bound modules: refuse new refreshes, close the store once in-flight ones have saved. */
function retire(modules: AuthStorageModules): void {
	modules.refresher.close(() => modules.pool.close());
}
