import { describe, expect, test } from "bun:test";
import { createRoot } from "@oh-my-pi/pi-tui";
import { paintNode, staticEnvironment } from "@oh-my-pi/pi-tui/term/paint";
import { loadThemeSync } from "@oh-my-pi/pi-tui/theme/loader";
import type { ActiveAccountStatus, StatusLineSettings } from "../../../src/modes/view-model/status-line/types";
import type { StatusFacts } from "../../../src/ui/status/facts";
import { createStatusLine } from "../../../src/ui/status/status-line";
import "../../../src/ui/styles/status";
import { corpusStatusFacts } from "./fixture";

function renderModelLine(account: ActiveAccountStatus | null | undefined, showAccount?: boolean) {
	const env = staticEnvironment(loadThemeSync("dark", { symbolPreset: "unicode" }));
	const settings: StatusLineSettings = {
		preset: "custom",
		leftSegments: ["model"],
		rightSegments: [],
		...(showAccount !== undefined ? { segmentOptions: { model: { showAccount } } } : {}),
	};
	const facts: StatusFacts = { ...corpusStatusFacts(), account };
	let raw = "";
	createRoot(dispose => {
		try {
			const { preview } = createStatusLine({
				settings: () => settings,
				facts: () => facts,
				placement: () => ({ bar: "full", gap: false, autocomplete: false }),
			});
			raw = paintNode(env, preview(undefined), 120).rows[0] ?? "";
		} finally {
			dispose();
		}
	});
	return { raw, plain: Bun.stripANSI(raw).trim(), env };
}

describe("status line model segment account chip", () => {
	test("renders no account text when showAccount is absent", () => {
		const { plain } = renderModelLine({ label: "dev@example.com", fellBack: false });
		expect(plain).toContain("Opus");
		expect(plain).not.toContain("dev@example.com");
	});

	test("renders the serving account with account icon and fallover icon when off the default", () => {
		const matching = renderModelLine({ label: "dev@example.com", fellBack: false }, true);
		const accountIcon = matching.env.theme().symbols.icon("account");
		const falloverIcon = matching.env.theme().symbols.icon("accountFallover");
		expect(matching.plain).toContain(`${accountIcon} dev@example.com`);
		expect(matching.plain).not.toContain(falloverIcon);

		const fellBack = renderModelLine({ label: "backup@example.com (Acme)", fellBack: true }, true);
		expect(fellBack.plain).toContain(`${falloverIcon} backup@example.com (Acme)`);
		expect(fellBack.raw).not.toBe(matching.raw);
	});

	test("adds an advisor-marked chip for an advisor served by another account", () => {
		const { plain, env } = renderModelLine(
			{
				label: "dev@example.com",
				fellBack: false,
				advisors: [{ slug: "default", label: "advisor@example.com", fellBack: true }],
			},
			true,
		);
		const symbols = env.theme().symbols;
		expect(plain).toContain(`${symbols.icon("account")} dev@example.com`);
		expect(plain).toContain(`${symbols.icon("advisor")}${symbols.icon("accountFallover")} advisor@example.com`);
	});

	test("renders only the primary chip when no advisor account differs", () => {
		const { plain, env } = renderModelLine({ label: "dev@example.com", fellBack: false, advisors: [] }, true);
		const symbols = env.theme().symbols;
		expect(plain).toContain(`${symbols.icon("account")} dev@example.com`);
		expect(plain).not.toContain(symbols.icon("advisor"));
	});

	test("caps advisor chips at two and counts the remainder", () => {
		const { plain } = renderModelLine(
			{
				label: "dev@example.com",
				fellBack: false,
				advisors: [
					{ slug: "a", label: "one@example.com", fellBack: false },
					{ slug: "b", label: "two@example.com", fellBack: false },
					{ slug: "c", label: "three@example.com", fellBack: false },
				],
			},
			true,
		);
		expect(plain).toContain("one@example.com");
		expect(plain).toContain("two@example.com");
		expect(plain).not.toContain("three@example.com");
		expect(plain).toContain(" +1");
	});
});
