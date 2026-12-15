import type { UsageLimit, UsageReport } from "@oh-my-pi/pi-ai";
import { matchesUsageAccount } from "@oh-my-pi/pi-ai/auth/usage-report";
import { getOAuthProviders } from "@oh-my-pi/pi-ai/oauth";
import type {
	AuthStorage,
	DefaultAccountFallover,
	OAuthAccountIdentity,
	OAuthAccountSummary,
} from "../../session/auth-storage";
import { formatDuration, sanitizeText } from "@oh-my-pi/pi-utils";

/** Codex's orgName is the login-time plan, not a workspace name. */
export function codexUsagePlan(report: UsageReport): string | undefined {
	if (report.provider !== "openai-codex") return undefined;
	const plan = report.metadata?.planType;
	if (typeof plan !== "string" || !plan.trim()) return undefined;
	return sanitizeText(plan.trim().replace(/[\r\n\t]+/g, " "));
}

/** OAuth identity a usage report is attributed to, from its metadata or its limits' scopes. */
export function usageReportIdentity(report: UsageReport): OAuthAccountIdentity {
	const metadata = report.metadata ?? {};
	const read = (key: keyof OAuthAccountIdentity): string | undefined => {
		const value = metadata[key];
		return typeof value === "string" && value.length > 0 ? value : undefined;
	};
	const firstScoped = (key: "accountId" | "projectId" | "orgId"): string | undefined => {
		for (const limit of report.limits) {
			const value = limit.scope[key];
			if (value) return value;
		}
		return undefined;
	};
	return {
		email: read("email"),
		accountId: read("accountId") ?? firstScoped("accountId"),
		projectId: read("projectId") ?? firstScoped("projectId"),
		orgId: read("orgId") ?? firstScoped("orgId"),
		orgName: read("orgName"),
	};
}

/** Qualify Codex identities only when two reports have the same email. */
export function formatCodexUsageReportLabel(
	report: UsageReport,
	peers: readonly UsageReport[],
	base: string,
	redaction?: Map<string, string>,
	includePlan = true,
	orgStyle: "inline" | "parenthesized" = "parenthesized",
): string {
	const email = report.metadata?.email;
	const collision =
		typeof email === "string" && !!email && peers.some(peer => peer !== report && peer.metadata?.email === email);
	const rawOrg = collision
		? (report.metadata?.orgId ?? report.metadata?.accountId ?? `account ${peers.indexOf(report) + 1}`)
		: undefined;
	const clean = (value: string): string => sanitizeText((redaction?.get(value) ?? value).replace(/[\r\n\t]+/g, " "));
	const org =
		typeof rawOrg === "string" && rawOrg && rawOrg !== base
			? orgStyle === "inline"
				? ` · ${clean(rawOrg)}`
				: ` (${clean(rawOrg)})`
			: "";
	const identity = clean(base);
	const plan = includePlan ? codexUsagePlan(report) : undefined;
	return `${identity}${org}${plan ? ` · plan: ${plan}` : ""}`;
}

/**
 * Identity a usage limit is attributed to: an OAuth account identity, or —
 * when the account has no OAuth identifiers at all (API-key credentials) — a
 * durable credential row id. See {@link limitMatchesActiveAccount}.
 */
export type ActiveAccountIdentity = OAuthAccountIdentity & { credentialId?: number };

/**
 * The account a session's `provider` requests bill. API-key credentials have no OAuth identity
 * (resolveCredentialIdentityKey is OAuth-only), so they fall back to the stored row the router
 * serves the session from; usage reports probed from stored rows carry `metadata.credentialId`
 * for exactly this match. Without a sticky row (env/runtime key, or a seam that does not expose
 * it) attribution stays unknown.
 */
export function sessionActiveAccount(
	authStorage: { readonly [K in "oauth" | "sessions"]?: Partial<AuthStorage[K]> } | undefined,
	provider: string,
	sessionId: string | undefined,
): ActiveAccountIdentity | undefined {
	const oauthIdentity = authStorage?.oauth?.identity?.(provider, sessionId);
	if (oauthIdentity) return oauthIdentity;
	const sticky = authStorage?.sessions?.sticky?.(provider, sessionId);
	return sticky?.credentialId !== undefined ? { credentialId: sticky.credentialId } : undefined;
}

/**
 * Session marker label for an active OAuth identity: the base identifier
 * (email → accountId → projectId) suffixed with the organization when present
 * and distinct. Same-email Anthropic multi-org accounts share the base, so the
 * org suffix is the only field that tells the session's quota pool apart.
 * Codex usage labels instead use live report metadata via formatCodexUsageReportLabel.
 * Returns `undefined` when no identifier is recoverable.
 */
export function formatActiveAccountLabel(identity: OAuthAccountIdentity | undefined): string | undefined {
	if (!identity) return undefined;
	const base = identity.email || identity.accountId || identity.projectId;
	if (!base) return undefined;
	const org = identity.orgName || identity.orgId;
	return org && org !== base ? `${base} (${org})` : base;
}

/**
 * Compact label for one stored account among its siblings: the base identifier
 * alone when no sibling shares it, else the org-suffixed
 * {@link formatActiveAccountLabel} form. For width-constrained surfaces (the
 * status-line account chip) where `me@x (me@x's Organization)` doubles the cell
 * to say nothing — the org only carries information when two stored rows share
 * an identifier. `enterpriseUrl` is the last-resort base, matching the account
 * rows in `/account`.
 */
export function formatAccountLabelAmong(
	account: OAuthAccountSummary,
	siblings: readonly OAuthAccountSummary[],
): string | undefined {
	const base = accountLabelBase(account);
	if (!base) return formatActiveAccountLabel(account);
	const shared = siblings.some(
		candidate =>
			candidate.credentialId !== account.credentialId &&
			normalizeIdentityValue(accountLabelBase(candidate)) === normalizeIdentityValue(base),
	);
	return shared ? (formatActiveAccountLabel(account) ?? base) : base;
}

function accountLabelBase(account: OAuthAccountSummary): string | undefined {
	return account.email || account.accountId || account.projectId || account.enterpriseUrl?.trim() || undefined;
}

function normalizeIdentityValue(value: string | undefined): string | undefined {
	const trimmed = value?.trim();
	return trimmed ? trimmed.toLowerCase() : undefined;
}

/**
 * True when a usage column belongs to the active account. OAuth uses shared report attribution;
 * pinned API keys require a durable row ID, including IDs carried by merged same-account reports.
 */
export function limitMatchesActiveAccount(
	report: UsageReport,
	limit: UsageLimit,
	identity: ActiveAccountIdentity | undefined,
): boolean {
	if (!identity) return false;
	const metadata = report.metadata ?? {};
	if (identity.credentialId !== undefined) {
		// Merged same-account reports carry every contributing row id.
		const mergedIds = metadata.credentialIds;
		if (Array.isArray(mergedIds)) return mergedIds.includes(identity.credentialId);
		return metadata.credentialId === identity.credentialId;
	}
	return matchesUsageAccount(report, identity, { limit, allowOrgOnly: true });
}

/** True when any limit column in `report` belongs to the given OAuth identity. */
export function reportMatchesActiveAccount(report: UsageReport, identity: ActiveAccountIdentity | undefined): boolean {
	if (!identity) return false;
	return report.limits.some(limit => limitMatchesActiveAccount(report, limit, identity));
}

/**
 * One-line warning shown when a session falls over from its configured default
 * account to a sibling. Resolves both credential ids to display labels via the
 * provider's stored OAuth accounts, falling back to `account #<id>` when an id
 * no longer resolves (e.g. logged out mid-session).
 */
export function formatDefaultAccountFalloverNotice(
	fallover: DefaultAccountFallover,
	accounts: readonly OAuthAccountSummary[],
): string {
	const label = (credentialId: number): string => {
		const account = accounts.find(candidate => candidate.credentialId === credentialId);
		if (!account) return `account #${credentialId}`;
		const enterpriseUrl = account.enterpriseUrl?.trim();
		return (formatActiveAccountLabel(account) ?? enterpriseUrl) || `account #${credentialId}`;
	};
	const provider = getOAuthProviders().find(candidate => candidate.id === fallover.provider);
	const providerName = provider?.name ?? fallover.provider;
	const now = Date.now();
	const retryClause =
		fallover.retryAtMs !== undefined && fallover.retryAtMs > now
			? ` (retry in ${formatDuration(fallover.retryAtMs - now)})`
			: "";
	return `${providerName}: default account ${label(fallover.defaultCredentialId)} is temporarily unavailable${retryClause} — using ${label(fallover.usedCredentialId)} for the rest of this session.`;
}
