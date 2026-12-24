import type * as nodeFs from "node:fs";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import {
	type AssistantMessage,
	coerceServiceTierByFamily,
	getPremiumServiceTierRequests,
	type MessageAttribution,
	parseServiceTier,
	resolveModelServiceTier,
	type ServiceTierByFamily,
	type ToolCall,
	type ToolResultMessage,
	type Usage,
} from "@oh-my-pi/pi-ai";
import { classifyModel } from "@oh-my-pi/pi-catalog/compat/taxonomy";
import { getSessionsDir, isEnoent, logger } from "@oh-my-pi/pi-utils";
import type {
	AgentType,
	MessageStatsInput,
	SessionEntry,
	SessionMessageEntry,
	SessionModelUsageEntry,
	SessionServiceTierChangeEntry,
	SessionTypedEntry,
	SnapcompactCompactionStats,
	ToolApprovalStats,
	ToolCallStats,
	ToolResultLink,
	UserMessageLink,
	UserMessageStats,
} from "./types";
import {
	emptySpotlightRows,
	emptySpotlightState,
	SpotlightCollector,
	type SpotlightParseRows,
	type SpotlightParserState,
} from "./spotlight-ingest";
import { computeUserMessageMetrics, judgeProse } from "./user-metrics";

/** Basename of an advisor agent's transcript inside a session artifacts dir. */
const ADVISOR_TRANSCRIPT_BASENAME = "__advisor.jsonl";

/** Characters a persisted tool name may consist of without sanitization. */
const TOOL_NAME_PATTERN = /^[\w.:-]+$/;

/**
 * Classify which agent produced a transcript from its path within the sessions
 * directory. Layout: `<sessionsDir>/<project>/<file>.jsonl` is the `main`
 * agent; subagent and advisor transcripts live nested one level deeper inside
 * the session's artifacts dir (`<project>/<session>/<id>.jsonl`,
 * `<project>/<session>/__advisor.jsonl`). Any advisor transcript
 * (`__advisor.jsonl` or `__advisor.<slug>.jsonl`) — at any depth, including a
 * subagent's own advisor — counts as `advisor`; every other nested transcript
 * is a task `subagent`.
 */
export function classifyAgentType(sessionPath: string): AgentType {
	const base = path.basename(sessionPath);
	if (base === ADVISOR_TRANSCRIPT_BASENAME || (base.startsWith("__advisor.") && base.endsWith(".jsonl"))) {
		return "advisor";
	}
	const rel = path.relative(getSessionsDir(), sessionPath);
	// `<project>/<file>.jsonl` -> 2 segments. Deeper nesting is a subagent.
	return rel.split(path.sep).length <= 2 ? "main" : "subagent";
}

/**
 * Extract folder name from session filename.
 * Session files are named like: --work--pi--/timestamp_uuid.jsonl
 * The folder part uses -- as path separator.
 */
export function extractFolderFromPath(sessionPath: string): string {
	const sessionsDir = getSessionsDir();
	const rel = path.relative(sessionsDir, sessionPath);
	const projectDir = rel.split(path.sep)[0];
	// Convert --work--pi-- to /work/pi
	return projectDir.replace(/^--/, "/").replace(/--/g, "/");
}

/**
 * Check if an entry is an assistant message.
 */
function isAssistantMessage(entry: SessionEntry): entry is SessionMessageEntry {
	if (entry.type !== "message") return false;
	const msgEntry = entry as SessionMessageEntry;
	// Legacy sessions (pre-id tracking) recorded message entries without an `id`.
	// They're not linkable and would violate the messages.entry_id NOT NULL
	// constraint, so skip them at the parser boundary.
	if (typeof msgEntry.id !== "string" || msgEntry.id.length === 0) return false;
	return msgEntry.message?.role === "assistant";
}

function isModelUsage(entry: SessionEntry): entry is SessionModelUsageEntry {
	if (entry.type !== "model_usage") return false;
	const usageEntry = entry as SessionModelUsageEntry;
	return typeof usageEntry.id === "string" && usageEntry.id.length > 0;
}

/**
 * Check if an entry is a user message (non-toolResult).
 */
function isUserMessage(entry: SessionEntry): entry is SessionMessageEntry {
	if (entry.type !== "message") return false;
	const msgEntry = entry as SessionMessageEntry;
	if (typeof msgEntry.id !== "string" || msgEntry.id.length === 0) return false;
	return msgEntry.message?.role === "user";
}

/**
 * Check if an entry is a service-tier change.
 */
function isServiceTierChange(entry: SessionEntry): entry is SessionServiceTierChangeEntry {
	return entry.type === "service_tier_change";
}

/**
 * Check if an entry is a tool-result message.
 */
function isToolResultMessage(entry: SessionEntry): entry is SessionMessageEntry {
	if (entry.type !== "message") return false;
	return (entry as SessionMessageEntry).message?.role === "toolResult";
}

/**
 * Build the row for a snapcompact compaction entry. Entries of other methods,
 * legacy entries without `tokensAfter`, and malformed ones yield null.
 */
function extractSnapcompactCompaction(
	sessionFile: string,
	folder: string,
	entry: SessionEntry,
): SnapcompactCompactionStats | null {
	if (entry.type !== "compaction") return null;
	const { id, timestamp, method, tokensBefore, tokensAfter } = entry as SessionTypedEntry;
	if (method !== "snapcompact" || typeof id !== "string" || id.length === 0) return null;
	if (!isFiniteCount(tokensBefore) || !isFiniteCount(tokensAfter)) return null;
	const ts = typeof timestamp === "string" ? Date.parse(timestamp) : Number.NaN;
	if (!Number.isFinite(ts)) return null;
	return { sessionFile, entryId: id, folder, timestamp: ts, tokensBefore, tokensAfter };
}

function parseApprovalTimestamp(value: unknown, fallbackEntryTimestamp?: string): number | undefined {
	if (typeof value === "string") {
		const parsed = Date.parse(value);
		if (Number.isFinite(parsed)) return parsed;
	}
	if (typeof fallbackEntryTimestamp === "string") {
		const parsed = Date.parse(fallbackEntryTimestamp);
		if (Number.isFinite(parsed)) return parsed;
	}
	return undefined;
}

/**
 * Extract a partial or complete tool approval record from `tool_approval_requested`
 * or `tool_approval_resolved` custom journal entries.
 */
function extractToolApproval(sessionFile: string, folder: string, entry: SessionEntry): ToolApprovalStats | null {
	if (entry.type !== "custom") return null;
	if (!("customType" in entry) || typeof entry.customType !== "string") return null;
	if (entry.customType !== "tool_approval_requested" && entry.customType !== "tool_approval_resolved") {
		return null;
	}
	if (!("data" in entry) || !entry.data || typeof entry.data !== "object" || Array.isArray(entry.data)) {
		return null;
	}
	const data = entry.data as Record<string, unknown>;
	const entryTimestamp = "timestamp" in entry && typeof entry.timestamp === "string" ? entry.timestamp : undefined;
	const toolCallId = typeof data.toolCallId === "string" ? data.toolCallId.trim() : "";
	const rawToolName = typeof data.toolName === "string" ? data.toolName : "";
	const toolName = sanitizeToolName(rawToolName);
	if (!toolCallId || !toolName) return null;

	if (entry.customType === "tool_approval_requested") {
		const parentToolCallId =
			typeof data.parentToolCallId === "string" && data.parentToolCallId.length > 0
				? data.parentToolCallId
				: undefined;
		const approvalMode =
			typeof data.approvalMode === "string" && data.approvalMode.length > 0 ? data.approvalMode : undefined;
		const requestReason = typeof data.reason === "string" && data.reason.length > 0 ? data.reason : undefined;
		return {
			sessionFile,
			toolCallId,
			parentToolCallId,
			folder,
			toolName,
			approvalMode,
			requestedAt: parseApprovalTimestamp(data.requestedAt, entryTimestamp),
			requestReason,
		};
	}

	if (typeof data.approved !== "boolean") return null;
	const resolveReason = typeof data.reason === "string" && data.reason.length > 0 ? data.reason : undefined;
	return {
		sessionFile,
		toolCallId,
		folder,
		toolName,
		approved: data.approved,
		resolvedAt: parseApprovalTimestamp(data.resolvedAt, entryTimestamp),
		resolveReason,
	};
}

/**
 * Extract plain text from a user message content payload.
 */
function extractUserText(content: unknown): string {
	if (typeof content === "string") return content;
	if (!Array.isArray(content)) return "";
	const parts: string[] = [];
	for (const block of content) {
		if (block && typeof block === "object" && (block as { type?: unknown }).type === "text") {
			const text = (block as { text?: unknown }).text;
			if (typeof text === "string") parts.push(text);
		}
	}
	return parts.join("");
}

/**
 * Build user-message stats from an entry. Returns null for empty, synthetic, or agent-attributed content.
 */
function extractUserStats(sessionFile: string, folder: string, entry: SessionMessageEntry): UserMessageStats | null {
	const msg = entry.message as {
		role: "user";
		content?: unknown;
		synthetic?: boolean;
		attribution?: MessageAttribution;
	};
	if (msg.role !== "user" || msg.synthetic || msg.attribution === "agent") return null;
	const text = extractUserText(msg.content);
	if (!text.trim()) return null;
	const metrics = computeUserMessageMetrics(text);
	const prose = judgeProse(text);
	const ts = Date.parse(entry.timestamp);
	return {
		sessionFile,
		entryId: entry.id,
		folder,
		timestamp: Number.isFinite(ts) ? ts : 0,
		model: null,
		provider: null,
		chars: metrics.chars,
		words: metrics.words,
		yelling: metrics.yelling,
		profanity: metrics.profanity,
		anguish: metrics.anguish,
		negation: metrics.negation,
		repetition: metrics.repetition,
		blame: metrics.blame,
		prose,
		proseHash: prose ? Bun.hash(prose).toString(16) : "",
	};
}

/**
 * Session JSONL is written by older versions and foreign producers, so a token
 * counter is whatever was persisted, not what `Usage` declares. A non-numeric
 * bucket (`input: "10"`) must never be parsed and must never be summed: `+`
 * would concatenate it into the derived total and SQLite would coerce the
 * resulting string to a different, far larger number. A non-finite one
 * (`input: 1e999` is legal JSON) must not reach a NOT NULL column either.
 * Malformed input counts as absent.
 */
function isFiniteCount(value: unknown): value is number {
	return typeof value === "number" && Number.isFinite(value);
}

function finiteTokenCount(value: unknown): number {
	return isFiniteCount(value) ? value : 0;
}

/**
 * Token-bucket view for total derivation. Persisted session payloads are
 * outside-controlled (old versions, foreign producers), so every counter is
 * `unknown` and validated at read time.
 */
export interface UsageBucketView {
	totalTokens?: unknown;
	input?: unknown;
	output?: unknown;
	cacheRead?: unknown;
	cacheWrite?: unknown;
	orchestration?: { input?: unknown; output?: unknown; cacheRead?: unknown } | null;
}

/**
 * Total tokens for one usage payload, per the documented contract: the
 * conversation buckets plus provider-reported orchestration tokens. A present
 * finite provider total stays authoritative; a missing or malformed one
 * (absent, string, NaN) is derived from the buckets, which would otherwise
 * persist a zero total next to real token counts. Shared by ingest and the
 * trace builder so stored and displayed totals cannot disagree.
 */
export function resolveUsageTotal(usage: UsageBucketView | null | undefined): number {
	if (typeof usage?.totalTokens === "number" && Number.isFinite(usage.totalTokens)) return usage.totalTokens;
	if (!usage || typeof usage !== "object") return 0;
	const orchestration =
		usage.orchestration && typeof usage.orchestration === "object" ? usage.orchestration : undefined;
	return (
		finiteTokenCount(usage.input) +
		finiteTokenCount(usage.output) +
		finiteTokenCount(usage.cacheRead) +
		finiteTokenCount(usage.cacheWrite) +
		finiteTokenCount(orchestration?.input) +
		finiteTokenCount(orchestration?.output) +
		finiteTokenCount(orchestration?.cacheRead)
	);
}

/**
 * Extract stats from an assistant message entry.
 *
 * Session JSONL on disk is not guaranteed to match the current
 * `AssistantMessage` shape: crash-truncated turns, sessions written by older
 * versions, and foreign producers all flow through this parser. Every field
 * returned here feeds a NOT NULL column in stats.db, so malformed entries are
 * coerced (missing `stopReason`, token counts, `timestamp`) or skipped
 * (missing `model`/`provider`/`api`/`usage`) instead of crashing the whole
 * sync with a constraint violation.
 */
function extractStats(
	sessionFile: string,
	folder: string,
	entry: SessionMessageEntry,
	currentServiceTier: ServiceTierByFamily | undefined,
	agentType: AgentType,
): MessageStatsInput | null {
	const msg = entry.message as AssistantMessage;
	if (msg?.role !== "assistant") return null;
	if (typeof msg.model !== "string" || typeof msg.provider !== "string" || typeof msg.api !== "string") return null;
	const rawUsage = msg.usage as Partial<Usage> | undefined;
	if (!rawUsage || typeof rawUsage !== "object") return null;

	// Backfill: when the session recorded a premium tier (`priority`/`ultrafast`)
	// as the active service tier at this point but the AI usage payload was
	// captured before premium requests were folded into `premiumRequests`, derive
	// the count here so the "Premium Reqs" stat aggregates premium traffic on
	// re-sync. The tier the provider reported serving the turn (`msg.serviceTier`)
	// is authoritative — it is proof the tier reached the wire, so the
	// discovery-metadata gate is skipped; the session's live setting is only a
	// fallback for turns recorded before that field existed. Trust any non-zero
	// value already in `usage.premiumRequests` (Copilot multipliers or the new AI
	// code path) and only synthesise when the field is missing/zero.
	const recorded = rawUsage.premiumRequests ?? 0;
	const model = {
		provider: msg.provider,
		api: msg.api,
		identity: classifyModel(msg.provider, msg.model, { lenient: true }),
	};
	const servedTier = parseServiceTier(msg.serviceTier);
	const tier = servedTier ?? resolveModelServiceTier(currentServiceTier, model);
	const derived =
		recorded > 0 ? recorded : getPremiumServiceTierRequests(tier, model, { served: servedTier !== undefined });
	const wellFormed =
		isFiniteCount(rawUsage.input) &&
		isFiniteCount(rawUsage.output) &&
		isFiniteCount(rawUsage.cacheRead) &&
		isFiniteCount(rawUsage.cacheWrite) &&
		isFiniteCount(rawUsage.totalTokens);
	const usage: MessageStatsInput["usage"] =
		wellFormed && derived === recorded
			? (rawUsage as Usage)
			: {
					...rawUsage,
					input: finiteTokenCount(rawUsage.input),
					output: finiteTokenCount(rawUsage.output),
					cacheRead: finiteTokenCount(rawUsage.cacheRead),
					cacheWrite: finiteTokenCount(rawUsage.cacheWrite),
					// A present finite provider total stays authoritative; a missing
					// or malformed one (absent, string, NaN) is derived from the buckets.
					totalTokens: resolveUsageTotal(rawUsage),
					// An omitted `cost` must stay omitted: `resolveStoredCost` reads
					// absence as "no recorded price" and estimates the request, while
					// a zero would read as an explicitly free request.
					cost: rawUsage.cost,
					premiumRequests: derived,
				};

	return {
		sessionFile,
		entryId: entry.id,
		folder,
		model: msg.model,
		provider: msg.provider,
		api: msg.api,
		timestamp: coerceEntryTimestamp(msg.timestamp, entry),
		duration: msg.duration ?? null,
		ttft: msg.ttft ?? null,
		// A message persisted without a terminal stop reason never completed
		// normally: classify by whether it carried an error.
		stopReason: msg.stopReason ?? (msg.errorMessage ? "error" : "aborted"),
		errorMessage: msg.errorMessage ?? null,
		usage,
		agentType,
		serviceTier: servedTier ?? null,
	};
}

/**
 * Stored for a `model_usage` entry whose `purpose` is missing or not a string:
 * a non-null purpose is what keeps the row off the conversation turns.
 */
const UNKNOWN_PURPOSE = "unknown";

/**
 * Row for a `model_usage` entry (usage of a model call that is not a
 * conversation turn). It keeps the entry's raw `purpose`, which assistant
 * messages lack, and the request timings newer entries carry.
 */
function extractModelUsageStats(
	sessionFile: string,
	folder: string,
	entry: SessionModelUsageEntry,
	agentType: AgentType,
): MessageStatsInput | null {
	const timestamp = Date.parse(entry.timestamp);
	const stats = extractStats(
		sessionFile,
		folder,
		{
			type: "message",
			id: entry.id,
			parentId: entry.parentId,
			timestamp: entry.timestamp,
			message: {
				role: "assistant",
				content: [],
				api: entry.api,
				provider: entry.provider,
				model: entry.model,
				usage: entry.usage,
				stopReason: entry.stopReason ?? "stop",
				errorMessage: entry.errorMessage,
				timestamp: Number.isFinite(timestamp) ? timestamp : 0,
				duration: isFiniteCount(entry.duration) ? entry.duration : undefined,
				ttft: isFiniteCount(entry.ttft) ? entry.ttft : undefined,
			},
		},
		undefined,
		agentType,
	);
	if (!stats) return null;
	stats.purpose = typeof entry.purpose === "string" && entry.purpose.length > 0 ? entry.purpose : UNKNOWN_PURPOSE;
	return stats;
}

/** Message timestamp, falling back to the entry's ISO timestamp, then 0. */
function coerceEntryTimestamp(timestamp: number | undefined, entry: SessionMessageEntry): number {
	// A stored zero is the "no timestamp" sentinel, not 1970: fall through to
	// the entry envelope so a recoverable ISO time still selects its tariff.
	if (typeof timestamp === "number" && Number.isFinite(timestamp) && timestamp > 0) return timestamp;
	const ts = Date.parse(entry.timestamp);
	return Number.isFinite(ts) ? ts : 0;
}

/**
 * Extract one {@link ToolCallStats} per `toolCall` content block of an
 * assistant message. Returns an empty array for turns without tool calls.
 */
function extractToolCalls(
	sessionFile: string,
	folder: string,
	entry: SessionMessageEntry,
	agentType: AgentType,
): ToolCallStats[] {
	const msg = entry.message as AssistantMessage;
	if (msg?.role !== "assistant" || !Array.isArray(msg.content)) return [];
	// `tool_calls` columns are NOT NULL: skip turns that can't be attributed
	// (malformed persisted entries — see extractStats) and blocks missing ids.
	if (typeof msg.model !== "string" || typeof msg.provider !== "string") return [];

	const blocks = msg.content.filter(
		(block): block is ToolCall =>
			block !== null &&
			typeof block === "object" &&
			block.type === "toolCall" &&
			typeof block.id === "string" &&
			typeof block.name === "string",
	);
	if (blocks.length === 0) return [];

	const calls: ToolCallStats[] = [];
	for (const block of blocks) {
		// Names reduced to nothing by sanitization carry no tool identity:
		// skip them rather than attributing usage to garbage (see
		// sanitizeToolName). callsInTurn still counts the raw block total.
		const toolName = sanitizeToolName(block.name);
		if (toolName === null) continue;
		let argsChars = 0;
		try {
			argsChars = JSON.stringify(block.arguments ?? {}).length;
		} catch {
			// Non-serializable arguments (shouldn't happen in persisted JSONL); size unknown.
		}
		calls.push({
			sessionFile,
			entryId: entry.id,
			toolCallId: block.id,
			folder,
			toolName,
			model: msg.model,
			provider: msg.provider,
			timestamp: coerceEntryTimestamp(msg.timestamp, entry),
			agentType,
			callsInTurn: blocks.length,
			argsChars,
		});
	}
	return calls;
}

/**
 * Tool names as persisted can be polluted by provider-side parse garbage — a
 * gateway may hand the model's whole invocation text back as the function
 * name (e.g. `bash command="ls -la …"` with a stray in-band closer), which
 * then shows up verbatim in every `GROUP BY tool_name` aggregate and the
 * dashboard tool filter. Reduce such names to their leading identifier token;
 * names that yield no identifier at all carry no tool identity and are
 * returned as `null` so the row is skipped.
 */
function sanitizeToolName(name: string): string | null {
	const trimmed = name.trim();
	if (trimmed.length === 0) return null;
	if (TOOL_NAME_PATTERN.test(trimmed)) return trimmed;
	const candidate = trimmed.split(/[^\w.:-]/)[0] ?? "";
	return candidate.length > 0 ? candidate : null;
}

/** A call the agent loop skipped carries a synthetic `executed: false` result: it never ran, so it is no tool error. */
function isToolExecutionError(message: { isError?: unknown; details?: unknown }): boolean {
	if (message.isError !== true) return false;
	const details = message.details as { __synthetic?: unknown; executed?: unknown } | null | undefined;
	return !(details?.__synthetic === true && details.executed === false);
}

/**
 * Build the result linkage for a `toolResult` entry: text characters fed back
 * into context plus the error flag, keyed to the originating call.
 */
function extractToolResultLink(sessionFile: string, entry: SessionMessageEntry): ToolResultLink | null {
	const msg = entry.message as ToolResultMessage;
	if (msg.role !== "toolResult" || typeof msg.toolCallId !== "string" || msg.toolCallId.length === 0) return null;
	let resultChars = 0;
	if (Array.isArray(msg.content)) {
		for (const block of msg.content) {
			if (block && typeof block === "object" && block.type === "text" && typeof block.text === "string") {
				resultChars += block.text.length;
			}
		}
	}
	return {
		sessionFile,
		toolCallId: msg.toolCallId,
		resultChars,
		isError: isToolExecutionError(msg),
	};
}

const LF = 0x0a;
const CR = 0x0d;
const jsonLineDecoder = new TextDecoder();

/** Positional read granularity. Verified flat-RSS on a 6.3 GB transcript. */
const READ_CHUNK_BYTES = 4 * 1024 * 1024;
/** Bytes of a transcript one `parseSessionFile` call consumes before yielding. */
export const PARSE_CHUNK_BYTES = 256 * 1024 * 1024;
/** A single JSONL line longer than this is discarded rather than buffered. */
const MAX_LINE_BYTES = 64 * 1024 * 1024;

function parseJsonLine(line: Uint8Array): SessionEntry | null {
	let end = line.length;
	while (end > 0 && line[end - 1] === CR) end--;
	if (end === 0) return null;
	try {
		return JSON.parse(jsonLineDecoder.decode(line.subarray(0, end))) as SessionEntry;
	} catch {
		return null;
	}
}

/**
 * Walk the JSONL lines of `sessionPath` starting at byte `start`, reading at
 * most {@link READ_CHUNK_BYTES} per positional read so peak memory stays flat
 * regardless of file size (advisor transcripts on real machines reach 13 GB,
 * which no single allocation can serve).
 *
 * `visit` receives a view into the read buffer and must not retain it past the
 * call; returning `false` stops the scan without committing that line.
 *
 * Returns the absolute offset just past the last committed line terminator —
 * always a line boundary, so it is safe to persist and resume from — and
 * whether the scan reached end of file. The scan also stops once `maxBytes`
 * have been committed since `start`.
 */
async function scanSessionLines(
	sessionPath: string,
	start: number,
	maxBytes: number,
	visit: (line: Uint8Array) => boolean,
): Promise<{ read: number; done: boolean }> {
	const file = Bun.file(sessionPath);
	const size = file.size;
	let pos = Math.min(Math.max(0, start), size);
	const begin = pos;
	let read = pos;
	if (pos >= size) return { read, done: true };

	let carry: Uint8Array | null = null;
	let discarding = false;

	while (pos < size) {
		const chunk = await file.slice(pos, Math.min(size, pos + READ_CHUNK_BYTES)).bytes();
		// File shrank mid-scan (rotation/truncation); commit what we have.
		if (chunk.length === 0) return { read, done: true };
		const chunkBase = pos;
		pos += chunk.length;

		let c = 0;
		while (c < chunk.length) {
			const nl = chunk.indexOf(LF, c);
			if (nl === -1) {
				if (!discarding) {
					const rest = chunk.subarray(c);
					const carried: number = carry?.length ?? 0;
					if (carried + rest.length > MAX_LINE_BYTES) {
						carry = null;
						discarding = true;
						logger.warn("stats: skipping oversized session line", { sessionPath, offset: read });
					} else {
						// Copy: `rest` views the chunk buffer, which the next read replaces.
						const merged = new Uint8Array(carried + rest.length);
						if (carry) merged.set(carry, 0);
						merged.set(rest, carried);
						carry = merged;
					}
				}
				break;
			}
			if (discarding) {
				discarding = false;
			} else {
				let line: Uint8Array;
				if (carry) {
					const merged = new Uint8Array(carry.length + (nl - c));
					merged.set(carry, 0);
					merged.set(chunk.subarray(c, nl), carry.length);
					line = merged;
					carry = null;
				} else {
					line = chunk.subarray(c, nl);
				}
				if (!visit(line)) return { read, done: false };
			}
			read = chunkBase + nl + 1;
			c = nl + 1;
			// Budget exhausted. If it ran out exactly at EOF the caller has the
			// whole file, so report `done` and save it a no-op round trip.
			if (read - begin >= maxBytes) return { read, done: read >= size };
		}
	}

	// Final line without a trailing newline: surface it, but leave its bytes
	// uncommitted so a later append completes the line. Every insert path is an
	// idempotent upsert, so re-visiting it on the next sync is harmless.
	if (carry && !discarding && carry.length > 0) visit(carry);
	return { read, done: true };
}

/** Parse every well-formed entry in a transcript buffer (malformed lines skipped). */
export function parseAllSessionEntries(bytes: Uint8Array): SessionEntry[] {
	const entries: SessionEntry[] = [];
	let cursor = 0;
	while (cursor < bytes.length) {
		const newline = bytes.indexOf(LF, cursor);
		const hasNewline = newline !== -1;
		const lineEnd = hasNewline ? newline : bytes.length;
		const entry = parseJsonLine(bytes.subarray(cursor, lineEnd));
		if (entry) entries.push(entry);
		if (!hasNewline) break;
		cursor = newline + 1;
	}
	return entries;
}

/**
 * Entries that start a new request below a user message rather than lead to its reply: a `/clear` and the custom
 * messages that open a user turn (a directly invoked skill, a collab peer's prompt, a request a /btw answer passed
 * on), as the coding agent's `isUserTurnInitiator` defines them.
 */
function startsNewRequest(entry: SessionEntry): boolean {
	if (entry.type === "reset_boundary") return true;
	if (entry.type !== "custom_message" || !("customType" in entry) || !("attribution" in entry)) return false;
	return (
		entry.attribution === "user" &&
		(entry.customType === "skill-prompt" || entry.customType === "collab-prompt" || entry.customType === "btw-inject")
	);
}

/**
 * Links each user message to its reply across tail reads. The agent writes non-message entries (the system-prompt
 * digest, extension notices, side-model usage, title changes) between a user message and its reply, so the reply is
 * the first assistant message descending from the user message through such entries. Another message or a new
 * request on the way ends that branch only; a sibling branch can still carry the reply.
 */
class ReplyTracker {
	/** User messages still awaiting a reply and the non-message entries beneath them, each to its user message. */
	readonly #waiting: Map<string, string>;

	constructor(waiting?: Record<string, string>) {
		this.#waiting = new Map(waiting ? Object.entries(waiting) : undefined);
	}

	get state(): Record<string, string> {
		return Object.fromEntries(this.#waiting);
	}

	/** The user message `entry` answers, if `entry` is an assistant message descending from it through non-message entries. */
	visit(entry: SessionEntry): string | undefined {
		if (isUserMessage(entry)) {
			this.#waiting.set(entry.id, entry.id);
			return undefined;
		}
		const parentId = "parentId" in entry ? entry.parentId : undefined;
		const user = typeof parentId === "string" ? this.#waiting.get(parentId) : undefined;
		if (!user) return undefined;
		if (isAssistantMessage(entry)) {
			for (const [waitingId, waitingUser] of this.#waiting) {
				if (waitingUser === user) this.#waiting.delete(waitingId);
			}
			return user;
		}
		if (entry.type !== "message" && !startsNewRequest(entry) && "id" in entry && typeof entry.id === "string") {
			this.#waiting.set(entry.id, user);
		}
		return undefined;
	}
}

/** `TAN_FORK_BOUNDARY_CUSTOM_TYPE` of coding-agent's session entries: a `/tan` clone's end-of-copy marker. */
const TAN_FORK_BOUNDARY = "tan-fork-boundary";
const TAN_FORK_BOUNDARY_BYTES = new TextEncoder().encode(TAN_FORK_BOUNDARY);
const INHERITED_THROUGH_BYTES = new TextEncoder().encode("inheritedThroughEntryId");
const MARKER_OVERLAP_BYTES = Math.max(TAN_FORK_BOUNDARY_BYTES.length, INHERITED_THROUGH_BYTES.length) - 1;

/** Streaming byte prefilter so non-reset-fork transcripts pay no second JSON pass and flat RSS on multi-GB files. */
async function fileContainsAny(sessionPath: string, needles: readonly Uint8Array[]): Promise<boolean> {
	const file = Bun.file(sessionPath);
	const size = file.size;
	let pos = 0;
	let tail = new Uint8Array(0);
	while (pos < size) {
		const chunk = await file.slice(pos, Math.min(size, pos + READ_CHUNK_BYTES)).bytes();
		if (chunk.length === 0) break;
		pos += chunk.length;
		let window: Uint8Array;
		if (tail.length > 0) {
			window = new Uint8Array(tail.length + chunk.length);
			window.set(tail, 0);
			window.set(chunk, tail.length);
		} else {
			window = chunk;
		}
		const buf = Buffer.from(window.buffer, window.byteOffset, window.byteLength);
		for (const needle of needles) {
			if (buf.indexOf(needle) >= 0) return true;
		}
		const keep = Math.min(MARKER_OVERLAP_BYTES, window.length);
		tail = keep > 0 ? window.slice(window.length - keep) : new Uint8Array(0);
	}
	return false;
}

/**
 * The last entry of a reset fork's inherited prefix: the header's `SessionHeader.inheritedThroughEntryId`,
 * else, for a `/tan` clone written before that marker, the entry before its last `tan-fork-boundary` (the
 * clone appends the boundary right after the entries it copied). The last boundary counts whatever session
 * id it carries: a file derived from such a clone (an ordinary fork or copy) keeps the clone's boundary and
 * id under a new header, and everything before it is still an ancestor's copied prefix.
 *
 * Undefined for any other transcript, and for a header marker naming an entry the file does not hold: the
 * prefix then fails open, as coding-agent's `inheritedMarkerWithin` does, instead of suppressing every row
 * of the session. Session files are written atomically, so a full read holds the marked entry if it exists.
 */
/** Walk JSONL lines in an already-loaded buffer, returning the byte offset past the last `\n`. */
function scanBytesLines(bytes: Uint8Array, visit: (line: Uint8Array) => boolean): number {
	let pos = 0;
	let read = 0;
	while (pos < bytes.length) {
		const nl = bytes.indexOf(LF, pos);
		if (nl === -1) {
			const tail = bytes.subarray(pos);
			if (tail.length > 0) visit(tail);
			return read;
		}
		if (!visit(bytes.subarray(pos, nl))) return read;
		read = nl + 1;
		pos = nl + 1;
	}
	return read;
}

/** In-memory equivalent of {@link findInheritedPrefixEnd} when the whole transcript is already buffered. */
function inheritedPrefixEndFromBytes(bytes: Uint8Array): string | undefined {
	const buf = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
	if (buf.indexOf(INHERITED_THROUGH_BYTES) < 0 && buf.indexOf(TAN_FORK_BOUNDARY_BYTES) < 0) {
		return undefined;
	}
	let marker: string | undefined;
	let markerFound = false;
	let previous: string | undefined;
	let legacy: string | undefined;
	scanBytesLines(bytes, line => {
		const entry = parseJsonLine(line);
		if (!entry) return true;
		if (entry.type === "session") {
			const through = "inheritedThroughEntryId" in entry ? entry.inheritedThroughEntryId : undefined;
			if (typeof through === "string") marker = through;
			return true;
		}
		if (entry.type === "custom" && "customType" in entry && entry.customType === TAN_FORK_BOUNDARY) {
			legacy = previous;
			return true;
		}
		if ("id" in entry && typeof entry.id === "string") {
			previous = entry.id;
			if (entry.id === marker) markerFound = true;
		}
		return true;
	});
	if (marker === undefined) return legacy;
	return markerFound ? marker : undefined;
}

async function findInheritedPrefixEnd(sessionPath: string): Promise<string | undefined> {
	if (!(await fileContainsAny(sessionPath, [INHERITED_THROUGH_BYTES, TAN_FORK_BOUNDARY_BYTES]))) {
		return undefined;
	}
	let marker: string | undefined;
	let markerFound = false;
	let previous: string | undefined;
	let legacy: string | undefined;
	await scanSessionLines(sessionPath, 0, Number.POSITIVE_INFINITY, line => {
		const entry = parseJsonLine(line);
		if (!entry) return true;
		if (entry.type === "session") {
			const through = "inheritedThroughEntryId" in entry ? entry.inheritedThroughEntryId : undefined;
			if (typeof through === "string") marker = through;
			return true;
		}
		if (entry.type === "custom" && "customType" in entry && entry.customType === TAN_FORK_BOUNDARY) {
			legacy = previous;
			return true;
		}
		if ("id" in entry && typeof entry.id === "string") {
			previous = entry.id;
			if (entry.id === marker) markerFound = true;
		}
		return true;
	});
	if (marker === undefined) return legacy;
	return markerFound ? marker : undefined;
}

/** A transcript's header identity, and whether it is a reset fork ({@link readResetFork}). */
export interface ResetForkHeader {
	id?: string;
	parentSession?: string;
	resetFork: boolean;
}

/**
 * Read `sessionPath`'s header identity and whether the file can hold a reset fork's inherited prefix
 * ({@link findInheritedPrefixEnd}): a header marker, or a legacy `/tan` boundary in a file whose header names a
 * parent. Only a file whose header names a parent, and has no marker, reads past its header line. Null for a
 * file without a header or one that cannot be read: the upgrade scan skips what it cannot re-parse anyway.
 */
export async function readResetFork(sessionPath: string): Promise<ResetForkHeader | null> {
	try {
		const box: { header: SessionEntry | null } = { header: null };
		await scanSessionLines(sessionPath, 0, Number.POSITIVE_INFINITY, line => {
			box.header = parseJsonLine(line);
			// `SessionManager` writes a fixed-width title slot ahead of the header line.
			return box.header?.type === "title";
		});
		const { header } = box;
		if (header?.type !== "session") return null;
		const id = "id" in header && typeof header.id === "string" ? header.id : undefined;
		const parentSession =
			"parentSession" in header && typeof header.parentSession === "string" ? header.parentSession : undefined;
		let resetFork = "inheritedThroughEntryId" in header && typeof header.inheritedThroughEntryId === "string";
		if (!resetFork && parentSession !== undefined) {
			resetFork = await fileContainsAny(sessionPath, [TAN_FORK_BOUNDARY_BYTES]);
		}
		return { id, parentSession, resetFork };
	} catch {
		return null;
	}
}

/**
 * Tracks a reset fork's inherited prefix ({@link findInheritedPrefixEnd}): the model calls the fork copied
 * from its parent. They are the parent's calls, so they become no request rows here. Fork copies keep
 * their entry ids, so the parent's own rows win regardless of which file syncs first. A tail read never
 * has one: the fork writes its whole prefix when it creates the file, so the full read before it passed
 * the prefix's end (a multi-chunk read of a giant reset fork persists `#through` until passed).
 */
class InheritedPrefix {
	#through: string | undefined;

	/** `through`: the {@link findInheritedPrefixEnd} of the transcript, read from its first byte. */
	constructor(through?: string) {
		this.#through = through;
	}

	/** Remaining marker entry id if the inherited prefix has not yet been passed. */
	get remaining(): string | undefined {
		return this.#through;
	}

	/** Whether `entry` lies at or before the end of the inherited prefix. */
	visit(entry: SessionEntry): boolean {
		if (this.#through === undefined || entry.type === "session") return false;
		if ("id" in entry && entry.id === this.#through) this.#through = undefined;
		return true;
	}
}

/** Cursor state recovered from a transcript prefix: the active service tier, awaited replies, inherited prefix, and Spotlight state. */
interface PrefixState {
	serviceTier: ServiceTierByFamily | null;
	spotlight: SpotlightParserState;
	replies: Record<string, string>;
	inherited: InheritedPrefix;
}

/**
 * Recover the service tier, awaited replies, inherited prefix and Spotlight state at
 * `endOffset` by replaying the preceding bytes without materializing them.
 * `endOffset` always comes from a previous `newOffset` and is therefore a line
 * boundary, so passing it as the byte budget stops the scan exactly there.
 * Spotlight consumes entries of every type, so no line can be skipped by a
 * byte prefilter; each line is parsed.
 */
async function scanPrefixState(sessionPath: string, folder: string, endOffset: number): Promise<PrefixState> {
	let tier: ServiceTierByFamily | undefined;
	const spotlight = new SpotlightCollector(sessionPath, folder, emptySpotlightState(), false);
	const replies = new ReplyTracker();
	const inherited = new InheritedPrefix(await findInheritedPrefixEnd(sessionPath));
	await scanSessionLines(sessionPath, 0, endOffset, line => {
		const entry = parseJsonLine(line);
		if (!entry) return true;
		replies.visit(entry);
		const inheritedEntry = inherited.visit(entry);
		if (isServiceTierChange(entry)) tier = coerceServiceTierByFamily(entry.serviceTier);
		else spotlight.visit(entry, inheritedEntry);
		return true;
	});
	return { serviceTier: tier ?? null, spotlight: spotlight.state, replies: replies.state, inherited };
}

/**
 * Persisted parse cursor for one transcript: where the last pass stopped, the
 * file identity and tail hash that prove the cursor still points into the same
 * byte stream, and the service tier active at `offset` (so an incremental sync
 * of a huge transcript does not replay the prefix to recover it).
 */
export interface SessionParserState {
	version: 1;
	offset: number;
	ino: number;
	birthtimeMs: number;
	size: number;
	mtimeMs: number;
	checkpoint: string;
	serviceTier: ServiceTierByFamily | null;
	/** This cursor was unreadable during reconciliation; retry from byte zero even if the file is unchanged. */
	replayPending?: true;
	/** Absent in cursors persisted before the Spotlight tables; such a tail parse starts from an empty state. */
	spotlight?: SpotlightParserState;
	/** Absent in cursors persisted before replies were tracked; such a cursor is rebuilt from the transcript prefix. */
	pendingReplies?: Record<string, string>;
	/** Set only while a multi-chunk parse of a reset fork has not yet passed its inherited prefix end. */
	inheritedThrough?: string;
}

export interface ParseSessionOptions {
	/** Resume offset; must be a line boundary from a previous `newOffset`. Default 0. */
	fromOffset?: number;
	/**
	 * Persisted cursor for `fromOffset`. When it still matches the file on disk
	 * the appended tail is parsed directly and the recorded tier is reused;
	 * otherwise the file is re-read from byte 0 and `reset` is reported.
	 */
	state?: SessionParserState;
	/** Force a full re-parse from byte 0, ignoring `fromOffset` and `state`. */
	replay?: boolean;
	/**
	 * Active service tier at `fromOffset` for callers that carry the tier
	 * without a full cursor. `null` = none active; `undefined` = unknown, which
	 * makes this call replay the prefix with {@link scanPrefixState} to
	 * recover it (the replay also rebuilds the Spotlight state, so a supplied
	 * tier only overrides the replayed one). Ignored when `state` resumes.
	 */
	serviceTier?: ServiceTierByFamily | null;
	/** Soft byte budget for this call; the scan stops at the next line boundary past it. */
	maxBytes?: number;
}

export interface ParseSessionResult {
	stats: MessageStatsInput[];
	userStats: UserMessageStats[];
	userLinks: UserMessageLink[];
	toolCalls: ToolCallStats[];
	toolResults: ToolResultLink[];
	toolApprovals: ToolApprovalStats[];
	snapcompactCompactions: SnapcompactCompactionStats[];
	spotlight: SpotlightParseRows;
	newOffset: number;
	/** Cursor to persist and feed back as `state` on the next pass for this file. */
	parserState?: SessionParserState;
	/** The file did not continue the persisted cursor, so it was re-read from byte 0. */
	reset?: boolean;
	/** Active tier at `newOffset`; feed back into the next call for this file. */
	serviceTier: ServiceTierByFamily | null;
	/** True when `newOffset` reached end of file as observed by this pass. */
	done: boolean;
}

const CHECKPOINT_BYTES = 256;

/**
 * The {@link CHECKPOINT_BYTES} bytes ending at `end`. Hashing them proves a
 * stored offset still points into the same byte stream, which catches a file
 * rewritten in place at an identical size.
 */
async function readCheckpoint(sessionPath: string, end: number): Promise<Uint8Array> {
	if (end <= 0) return new Uint8Array(0);
	return await Bun.file(sessionPath)
		.slice(Math.max(0, end - CHECKPOINT_BYTES), end)
		.bytes();
}

/**
 * Whether `info` is still the file a cursor was taken from. The device number is deliberately not part of
 * this: ZFS and others renumber it across mounts and reboots while the transcript stays intact; `ino` +
 * `birthtimeMs` (plus size/mtime at call sites) identify the file.
 */
export function matchesSessionFile(state: SessionParserState, info: nodeFs.Stats): boolean {
	return state.ino === info.ino && state.birthtimeMs === info.birthtimeMs;
}

/**
 * Parse a slice of a session file and extract assistant/user/tool stats.
 *
 * Reading is incremental in two dimensions: `fromOffset` (validated against
 * `state`) skips bytes already committed by an earlier sync, and `maxBytes`
 * caps how much this call consumes so multi-gigabyte transcripts are ingested
 * in bounded-memory chunks. Callers loop until `done`, feeding
 * `newOffset`/`parserState` back in. A cursor that no longer matches the file
 * on disk — different inode, shrunk, rewritten in place, or a mismatched tail
 * hash — re-reads from byte 0 and reports `reset` so the caller can discard the
 * rows it already stored for that file.
 *
 * Service-tier carry-over: the tier is session-scoped state derived from
 * `service_tier_change` entries that decides whether subsequent OpenAI
 * assistant replies count as premium requests. Incremental syncs that resume
 * past the most-recent tier change would otherwise lose it and silently record
 * `premiumRequests = 0` for priority traffic (the coding-agent stopped folding
 * the tier into `usage.premiumRequests` after 13f59162e — the parser is now the
 * sole source of truth). A resumed `state` carries the tier; without one the
 * prefix is replayed to recover it.
 */
export async function parseSessionFile(
	sessionPath: string,
	options: ParseSessionOptions = {},
): Promise<ParseSessionResult> {
	const fromOffset = Math.max(0, options.fromOffset ?? 0);
	const maxBytes = options.maxBytes ?? PARSE_CHUNK_BYTES;
	const state = options.state;
	const replay = options.replay === true;

	const folder = extractFolderFromPath(sessionPath);
	const agentType = classifyAgentType(sessionPath);
	const stats: MessageStatsInput[] = [];
	const userStats: UserMessageStats[] = [];
	const userLinks: UserMessageLink[] = [];
	const toolCalls: ToolCallStats[] = [];
	const toolResults: ToolResultLink[] = [];
	const approvalsById = new Map<string, ToolApprovalStats>();
	const snapcompactCompactions: SnapcompactCompactionStats[] = [];
	// First call per id: the row `INSERT OR IGNORE` keeps, so it can be written with its result.
	const callsById = new Map<string, ToolCallStats>();
	let currentServiceTier: ServiceTierByFamily | null | undefined;
	let reset = false;
	let spotlight = new SpotlightCollector(sessionPath, folder, emptySpotlightState());
	let replies = new ReplyTracker();
	let inherited = new InheritedPrefix();

	// Reduce each entry immediately so full replays do not retain tool-output/message bodies.
	const visit = (entry: SessionEntry): void => {
		const answered = replies.visit(entry);
		// The parent's copied calls bill to the parent, whichever transcript syncs first.
		const inheritedCall = inherited.visit(entry);
		spotlight.visit(entry, inheritedCall);
		if (isServiceTierChange(entry)) {
			currentServiceTier = coerceServiceTierByFamily(entry.serviceTier) ?? null;
			return;
		}
		const compaction = extractSnapcompactCompaction(sessionPath, folder, entry);
		if (compaction) {
			snapcompactCompactions.push(compaction);
			return;
		}
		const approval = extractToolApproval(sessionPath, folder, entry);
		if (approval) {
			// Approvals of copied calls are the parent's, like the calls they gate.
			if (inheritedCall) return;
			const existing = approvalsById.get(approval.toolCallId);
			if (existing) {
				if (approval.parentToolCallId !== undefined) existing.parentToolCallId = approval.parentToolCallId;
				if (approval.approvalMode !== undefined) existing.approvalMode = approval.approvalMode;
				if (approval.requestedAt !== undefined) existing.requestedAt = approval.requestedAt;
				if (approval.requestReason !== undefined) existing.requestReason = approval.requestReason;
				if (approval.approved !== undefined) existing.approved = approval.approved;
				if (approval.resolvedAt !== undefined) existing.resolvedAt = approval.resolvedAt;
				if (approval.resolveReason !== undefined) existing.resolveReason = approval.resolveReason;
			} else {
				approvalsById.set(approval.toolCallId, approval);
			}
			return;
		}
		if (isUserMessage(entry)) {
			// A copied prompt is the parent's: owning its row would leave the parent's reply link nothing to fill.
			if (inheritedCall) return;
			const userMsg = extractUserStats(sessionPath, folder, entry);
			if (userMsg) userStats.push(userMsg);
			return;
		}
		if (isToolResultMessage(entry)) {
			const link = extractToolResultLink(sessionPath, entry);
			if (!link) return;
			toolResults.push(link);
			const call = callsById.get(link.toolCallId);
			if (call && call.resultChars === undefined) {
				call.resultChars = link.resultChars;
				call.isError = link.isError;
			}
			return;
		}
		if (isModelUsage(entry)) {
			const modelUsageStats = inheritedCall ? null : extractModelUsageStats(sessionPath, folder, entry, agentType);
			if (modelUsageStats) stats.push(modelUsageStats);
			return;
		}
		if (isAssistantMessage(entry)) {
			const msgStats = inheritedCall
				? null
				: extractStats(sessionPath, folder, entry, currentServiceTier ?? undefined, agentType);
			if (msgStats) stats.push(msgStats);
			// The copied calls are the parent's too, joined to its request rows by entry id.
			if (inheritedCall) return;
			for (const call of extractToolCalls(sessionPath, folder, entry, agentType)) {
				toolCalls.push(call);
				if (!callsById.has(call.toolCallId)) callsById.set(call.toolCallId, call);
			}
			// Persist links even when the user entry was ingested in an earlier tail read.
			const msg = entry.message;
			if (answered && msg.role === "assistant" && msg.model && msg.provider) {
				userLinks.push({
					sessionFile: sessionPath,
					entryId: answered,
					model: msg.model,
					provider: msg.provider,
				});
			}
		}
	};

	try {
		const info = await fs.stat(sessionPath);
		let resume = !replay && state?.version === 1 && state.offset === fromOffset;
		if (resume && state) {
			reset =
				!matchesSessionFile(state, info) ||
				info.size < state.size ||
				(info.size === state.size && info.mtimeMs !== state.mtimeMs);
			if (!reset) {
				const previous = await readCheckpoint(sessionPath, fromOffset);
				reset = Bun.hash(previous).toString(16) !== state.checkpoint;
			}
			// A cursor written before replies were tracked rebuilds its state from the prefix instead.
			resume = !reset && state.pendingReplies !== undefined;
		}
		if (fromOffset > info.size) reset = true;
		const start = reset || replay ? 0 : fromOffset;

		let read: number;
		let done: boolean;
		let checkpointBytes: Uint8Array;
		// Common case: fresh parse of a transcript that fits in one read chunk.
		// Read it once so inherited-prefix detection, entry parsing, and the tail
		// checkpoint share one buffer instead of double-reading the file.
		if (start === 0 && info.size <= READ_CHUNK_BYTES && info.size <= maxBytes) {
			currentServiceTier = null;
			const bytes = info.size > 0 ? await Bun.file(sessionPath).slice(0, info.size).bytes() : new Uint8Array(0);
			inherited = new InheritedPrefix(inheritedPrefixEndFromBytes(bytes));
			read = scanBytesLines(bytes, line => {
				const entry = parseJsonLine(line);
				if (entry) visit(entry);
				return true;
			});
			done = true;
			checkpointBytes = read > 0 ? bytes.subarray(Math.max(0, read - CHECKPOINT_BYTES), read) : new Uint8Array(0);
		} else {
			// Nothing precedes byte 0, so a fresh parse never pays for a prefix scan.
			if (start === 0) {
				currentServiceTier = null;
				inherited = new InheritedPrefix(await findInheritedPrefixEnd(sessionPath));
			} else if (resume) {
				currentServiceTier = state?.serviceTier ?? null;
				spotlight = new SpotlightCollector(sessionPath, folder, state?.spotlight ?? emptySpotlightState());
				replies = new ReplyTracker(state?.pendingReplies);
				inherited = new InheritedPrefix(state?.inheritedThrough);
			} else {
				// The Spotlight state is only recoverable by replaying the prefix, so a caller-supplied tier saves nothing.
				const prefix = await scanPrefixState(sessionPath, folder, start);
				currentServiceTier = options.serviceTier !== undefined ? options.serviceTier : prefix.serviceTier;
				spotlight = new SpotlightCollector(sessionPath, folder, prefix.spotlight);
				replies = new ReplyTracker(prefix.replies);
				inherited = prefix.inherited;
			}

			// Reduce each entry immediately so full replays do not retain tool-output/message bodies.
			const scanned = await scanSessionLines(sessionPath, start, maxBytes, line => {
				const entry = parseJsonLine(line);
				if (entry) visit(entry);
				return true;
			});
			read = scanned.read;
			done = scanned.done;
			checkpointBytes = await readCheckpoint(sessionPath, read);
		}

		await spotlight.finish();
		const checkpoint = Bun.hash(checkpointBytes).toString(16);
		const inheritedThrough = inherited.remaining;
		return {
			stats,
			userStats,
			userLinks,
			toolCalls,
			toolResults,
			toolApprovals: [...approvalsById.values()],
			snapcompactCompactions,
			spotlight: spotlight.rows,
			newOffset: read,
			serviceTier: currentServiceTier ?? null,
			done,
			reset,
			parserState: {
				version: 1,
				offset: read,
				ino: info.ino,
				birthtimeMs: info.birthtimeMs,
				size: info.size,
				mtimeMs: info.mtimeMs,
				checkpoint,
				serviceTier: currentServiceTier ?? null,
				spotlight: spotlight.state,
				pendingReplies: replies.state,
				...(inheritedThrough !== undefined ? { inheritedThrough } : {}),
			},
		};
	} catch (err) {
		if (isEnoent(err))
			return {
				stats: [],
				userStats: [],
				userLinks: [],
				toolCalls: [],
				toolResults: [],
				toolApprovals: [],
				snapcompactCompactions: [],
				spotlight: emptySpotlightRows(),
				newOffset: fromOffset,
				serviceTier: currentServiceTier ?? null,
				done: true,
			};
		throw err;
	}
}

/**
 * List all session directories (folders).
 */
export async function listSessionFolders(): Promise<string[]> {
	try {
		const sessionsDir = getSessionsDir();
		const entries = await fs.readdir(sessionsDir, { withFileTypes: true });
		return entries.filter(e => e.isDirectory()).map(e => path.join(sessionsDir, e.name));
	} catch {
		return [];
	}
}

/**
 * Name prefix of the scratch directories `omp gc --compress` creates beside
 * the files it copies on APFS. Their `.jsonl` files are transient copies of
 * transcripts, never transcripts of their own; a killed run can leave one
 * behind until the next `omp gc --compress --apply` removes it.
 */
export const COMPRESS_SCRATCH_PREFIX = ".omp-gc-compress-";

/** Whether `relativePath` (from any ancestor directory) lies inside a compress scratch directory. */
export function isCompressScratchPath(relativePath: string): boolean {
	return relativePath.split(/[\\/]/).some(part => part.startsWith(COMPRESS_SCRATCH_PREFIX));
}

/**
 * Directories a transcript walk never descends into. `local/**` holds a
 * session's `local://` artifacts — agents stage whole checkouts there, with
 * thousands of pnpm workspace symlinks and symlink loops — and `node_modules`
 * is likewise never a transcript home.
 */
const TRANSCRIPT_WALK_SKIP_DIRS = new Set(["local", "node_modules"]);

/**
 * Whether `relativePath` (from the sessions root) is a transcript the full scan
 * ignores: a compress scratch copy or anything inside a `local/` artifact tree
 * or `node_modules`. Live ingest applies the same rule, so a transcript copied
 * under `local/` never counts there while a fresh full scan skips it.
 */
export function isExcludedTranscriptPath(relativePath: string): boolean {
	return (
		isCompressScratchPath(relativePath) ||
		relativePath.split(/[\\/]/).some(part => TRANSCRIPT_WALK_SKIP_DIRS.has(part))
	);
}

/**
 * List all session files in a folder, excluding copies inside
 * `omp gc --compress` scratch directories.
 *
 * Walks manually rather than `readdir(..., { recursive: true })`: recursive
 * readdir follows directory symlinks on both Node and Bun (verified on Node 22
 * and Bun 1.4 — a symlink loop makes the walk never terminate), so a `local://`
 * artifact checkout with pnpm workspace links under a session dir turned the
 * stats sync into an unbounded walk that accumulated entries until the process
 * was OOM-killed (oh-my-pi#22253). Symlinks are skipped instead (a symlinked
 * transcript was never listed: its dirent is not a file) and
 * artifact/`node_modules` trees are never entered; valid transcript branches are
 * not depth-capped, since `task.maxRecursionDepth: -1` allows unlimited nesting.
 */
export async function listSessionFiles(folderPath: string): Promise<string[]> {
	const files: string[] = [];
	const pending: string[] = [folderPath];
	for (let dir = pending.pop(); dir !== undefined; dir = pending.pop()) {
		let dirents: nodeFs.Dirent[];
		try {
			dirents = await fs.readdir(dir, { withFileTypes: true });
		} catch {
			continue;
		}
		for (const entry of dirents) {
			// A symlink dirent is neither a file nor a directory, so links are never followed.
			if (entry.isFile()) {
				if (entry.name.endsWith(".jsonl")) files.push(path.join(dir, entry.name));
				continue;
			}
			if (!entry.isDirectory()) continue;
			if (TRANSCRIPT_WALK_SKIP_DIRS.has(entry.name)) continue;
			const child = path.join(dir, entry.name);
			if (isCompressScratchPath(path.relative(folderPath, child))) continue;
			pending.push(child);
		}
	}
	return files;
}

/**
 * List all session files across all folders.
 */
export async function listAllSessionFiles(): Promise<string[]> {
	const folders = await listSessionFolders();
	return (await Promise.all(folders.map(listSessionFiles))).flat();
}

/**
 * Find a specific entry in a session file. Uses the bounded scanner rather
 * than streaming the whole file, so looking up an entry in a multi-gigabyte
 * transcript costs one chunk of memory instead of the file's size.
 */
export async function getSessionEntry(sessionPath: string, entryId: string): Promise<SessionEntry | null> {
	let found: SessionEntry | null = null;
	try {
		await scanSessionLines(sessionPath, 0, Number.POSITIVE_INFINITY, line => {
			const entry = parseJsonLine(line);
			if (entry && "id" in entry && entry.id === entryId) {
				found = entry;
				return false;
			}
			return true;
		});
	} catch (err) {
		if (isEnoent(err)) return null;
		throw err;
	}
	return found;
}
