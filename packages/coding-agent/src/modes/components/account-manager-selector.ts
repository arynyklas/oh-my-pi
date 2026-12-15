import type { AccountSelectionEvent } from "@oh-my-pi/pi-ai";
import type { KeyEvent } from "@oh-my-pi/pi-tui";
import { decodeInput } from "@oh-my-pi/pi-tui/driver/input/decoder";
import type { Theme } from "@oh-my-pi/pi-tui/theme/contract";
import { currentTheme } from "@oh-my-pi/pi-tui/theme/runtime";
import { matchesSelectCancel, selectKeyId } from "../../config/keybindings/matchers";
import { truncateToWidth } from "../../utils/text-width";
import { sanitizeStatusText } from "../view-model/chrome/shared";
import type { SessionPinAccount } from "../view-model/overlays/session-account-selector";

/** Accounts shown at once before the list windows around the cursor. */
const ACCOUNT_WINDOW = 8;
/** Newest selection events rendered when the change-log pane is expanded. */
const EVENT_WINDOW = 8;

const KEY_HINT = "↑/↓ select · ↵ default · d clear · Shift+↑/↓ or [ ] reorder · l log · Esc close";

/**
 * Outcome of a mutation triggered from the account manager. `message` is shown
 * in the pane's status row; `tone` picks its color. Returning `undefined` means
 * "nothing to report".
 */
export interface AccountManagerActionResult {
	message: string;
	tone: "info" | "warning" | "error";
}

/**
 * One session account-change entry with the provider-session it belongs to.
 * Advisors run on their own provider-session ids, so the log has to name the
 * origin (`main` or the advisor slug) or two rows look identical.
 */
export interface AccountManagerEventRow {
	origin: string;
	event: AccountSelectionEvent;
}

/** Live state + mutations the account manager renders and drives. */
export interface AccountManagerOptions {
	providerName: string;
	/** `authStorage.describeCredentialSource()` for the provider, when known. */
	credentialSource: string | undefined;
	/** Stored accounts, re-read on every repaint so an edit's effect shows at once. */
	accounts: () => readonly SessionPinAccount[];
	/** Session selection rows sorted oldest-first; read live on every repaint. */
	events: () => readonly AccountManagerEventRow[];
	/** Compact quota line for one account, or `undefined` when usage is unavailable. */
	quotaFor: (account: SessionPinAccount) => string | undefined;
	/** True when the account is the provider's pinned default right now. */
	isDefault: (account: SessionPinAccount) => boolean;
	/** 1-based position in the provider's priority order, or `undefined` when unranked. */
	priorityRank: (account: SessionPinAccount) => number | undefined;
	onSetDefault: (account: SessionPinAccount) => AccountManagerActionResult | undefined;
	onClearDefault: () => AccountManagerActionResult | undefined;
	onMove: (account: SessionPinAccount, delta: -1 | 1) => AccountManagerActionResult | undefined;
	onCancel: () => void;
	requestRender: () => void;
}

function formatEventTime(atMs: number): string {
	const at = new Date(atMs);
	const pad = (value: number): string => String(value).padStart(2, "0");
	return `${pad(at.getHours())}:${pad(at.getMinutes())}:${pad(at.getSeconds())}`;
}

/**
 * Interactive `/account` pane: every stored OAuth account for the current
 * provider with its active/default/priority markers and quota, plus a
 * collapsed-by-default log of this session's account switches. Enter pins the
 * default, `d` clears it and Shift+↑/↓ (or `[`/`]`) rewrites the priority order;
 * the pane stays open across mutations so several edits need one invocation.
 */
export class AccountManagerSelectorComponent {
	readonly title: string;
	#options: AccountManagerOptions;
	#accounts: readonly SessionPinAccount[];
	#accountsByCredentialId = new Map<number, SessionPinAccount>();
	#selectedIndex = 0;
	#showLog = false;
	#status: AccountManagerActionResult | undefined;

	constructor(options: AccountManagerOptions) {
		this.title = `Accounts — ${sanitizeStatusText(options.providerName)}`;
		this.#options = options;
		this.#accounts = options.accounts();
		const activeIndex = this.#accounts.findIndex(account => account.active);
		if (activeIndex >= 0) this.#selectedIndex = activeIndex;
		this.#syncAccounts();
	}

	get selectedAccount(): SessionPinAccount | undefined {
		return this.#accounts[this.#selectedIndex];
	}

	#syncAccounts(): readonly SessionPinAccount[] {
		const accounts = this.#options.accounts();
		this.#accounts = accounts;
		this.#accountsByCredentialId = new Map(accounts.map(account => [account.credentialId, account]));
		if (accounts.length > 0) {
			this.#selectedIndex = Math.max(0, Math.min(this.#selectedIndex, accounts.length - 1));
		}
		return accounts;
	}

	#eventLabel(credentialId: number | undefined, email?: string, accountId?: string): string {
		if (credentialId === undefined) return "none";
		const known = this.#accountsByCredentialId.get(credentialId);
		if (known) return sanitizeStatusText(known.label);
		const fallback = email || accountId;
		return fallback ? sanitizeStatusText(fallback) : `#${credentialId}`;
	}

	/** Render the panel body rows for terminal width `width`. */
	renderContent(width: number, theme: Theme = currentTheme()): string[] {
		const rows: string[] = [];
		const pushLine = (text: string): void => {
			rows.push(truncateToWidth(text, Math.max(1, width)));
		};
		const pushDivider = (): void => {
			rows.push(theme.fg("dim", theme.symbols.box.horizontal.repeat(Math.max(0, width))));
		};

		const source = this.#options.credentialSource;
		pushLine(
			theme.fg(
				"muted",
				source
					? `credentials from ${sanitizeStatusText(source)}`
					: "credentials from stored OAuth logins (/login adds more)",
			),
		);
		rows.push("");

		const accounts = this.#syncAccounts();
		const total = accounts.length;
		const successIcon = theme.symbols.symbol("status.success");
		const cursorIcon = theme.symbols.symbol("nav.cursor");
		if (total === 0) {
			pushLine(theme.fg("dim", "No stored OAuth accounts for this provider."));
		} else {
			const start =
				total <= ACCOUNT_WINDOW
					? 0
					: Math.max(0, Math.min(this.#selectedIndex - Math.floor(ACCOUNT_WINDOW / 2), total - ACCOUNT_WINDOW));
			const end = Math.min(start + ACCOUNT_WINDOW, total);
			for (let index = start; index < end; index++) {
				const account = accounts[index];
				if (!account) continue;
				const selected = index === this.#selectedIndex;
				const rank = this.#options.priorityRank(account);
				const label = sanitizeStatusText(account.label);
				const markers: string[] = [];
				if (account.active) markers.push(theme.fg("success", `${successIcon} active`));
				if (this.#options.isDefault(account)) markers.push(theme.fg("accent", "★ default"));
				if (rank !== undefined) markers.push(theme.fg("muted", `priority ${rank}`));
				const number = `${account.position + 1}.`;
				const head = selected
					? `${theme.fg("accent", `${cursorIcon} `)}${theme.fg("accent", `${number} ${label}`)}`
					: `  ${number} ${label}`;
				pushLine(markers.length > 0 ? `${head}  ${markers.join("  ")}` : head);

				const quota = this.#options.quotaFor(account);
				if (quota) pushLine(theme.fg("dim", `      ${sanitizeStatusText(quota)}`));
				if (account.active) {
					pushLine(theme.fg("dim", "      in use by this session"));
				}
			}
			if (total > ACCOUNT_WINDOW) {
				pushLine(theme.fg("dim", `showing ${start + 1}-${end} of ${total}`));
			}
		}

		const events = this.#options.events();
		pushDivider();
		if (!this.#showLog) {
			const count = events.length;
			pushLine(
				theme.fg(
					"muted",
					count === 0
						? "Session account changes: none — l to expand"
						: `Session account changes: ${count} — l to expand`,
				),
			);
		} else {
			pushLine(theme.style("muted strong", "Session account changes"));
			if (events.length === 0) {
				pushLine(theme.fg("dim", "  No account changes this session."));
			} else {
				// AuthStorage hands back oldest-first; the newest switch is the one the
				// user is trying to explain, so it leads.
				const newestFirst = [...events].reverse();
				const shown = newestFirst.slice(0, EVENT_WINDOW);
				for (const { origin, event } of shown) {
					const from = this.#eventLabel(event.previousCredentialId);
					const to = this.#eventLabel(event.credentialId, event.email, event.accountId);
					const head = `  ${formatEventTime(event.atMs)} ${sanitizeStatusText(event.provider)} ${sanitizeStatusText(origin)}  ${from} → ${to}`;
					pushLine(`${theme.fg("dim", head)}  ${theme.fg("muted", sanitizeStatusText(event.reason))}`);
					if (event.detail) pushLine(theme.fg("dim", `           ${sanitizeStatusText(event.detail)}`));
				}
				const hidden = newestFirst.length - shown.length;
				if (hidden > 0) pushLine(theme.fg("dim", `  +${hidden} older change${hidden === 1 ? "" : "s"}`));
			}
		}

		pushDivider();
		pushLine(theme.fg("muted", KEY_HINT));
		const status = this.#status;
		if (status) {
			const color = status.tone === "error" ? "error" : status.tone === "warning" ? "warning" : "success";
			pushLine(theme.fg(color, sanitizeStatusText(status.message)));
		}
		return rows;
	}

	/** Re-read the live callbacks and repaint (after an external mutation). */
	refresh(): void {
		this.#syncAccounts();
		this.#options.requestRender();
	}

	#apply(result: AccountManagerActionResult | undefined): void {
		this.#status = result;
		this.refresh();
	}

	#move(delta: -1 | 1): void {
		const account = this.selectedAccount;
		if (!account) return;
		this.#apply(this.#options.onMove(account, delta));
	}

	/** Handle a parsed key event from the reactive overlay shell. */
	handleKey(key: KeyEvent): boolean {
		if (key.kind === "release") return false;
		if (matchesSelectCancel(key)) {
			this.#options.onCancel();
			return true;
		}
		if (key.id === "shift+up") {
			this.#move(-1);
			return true;
		}
		if (key.id === "shift+down") {
			this.#move(1);
			return true;
		}
		const selectId = selectKeyId(key);
		if (selectId === "up") {
			const total = this.#accounts.length;
			if (total > 0) this.#selectedIndex = this.#selectedIndex === 0 ? total - 1 : this.#selectedIndex - 1;
			this.#status = undefined;
			this.refresh();
			return true;
		}
		if (selectId === "down") {
			const total = this.#accounts.length;
			if (total > 0) this.#selectedIndex = this.#selectedIndex === total - 1 ? 0 : this.#selectedIndex + 1;
			this.#status = undefined;
			this.refresh();
			return true;
		}
		if (selectId === "confirm" || key.id === "enter" || key.id === "return") {
			const account = this.selectedAccount;
			if (account) this.#apply(this.#options.onSetDefault(account));
			return true;
		}
		const text = key.text;
		if (text === "[") {
			this.#move(-1);
			return true;
		}
		if (text === "]") {
			this.#move(1);
			return true;
		}
		if (text === "d") {
			this.#apply(this.#options.onClearDefault());
			return true;
		}
		if (text === "l") {
			this.#showLog = !this.#showLog;
			this.#status = undefined;
			this.refresh();
			return true;
		}
		return false;
	}

	/** Handle raw terminal key bytes (used by tests). */
	handleInput(keyData: string): void {
		for (const event of decodeInput(keyData)) {
			if (event.type === "key") this.handleKey(event.key);
		}
	}
}
