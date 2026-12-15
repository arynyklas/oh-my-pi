/** @jsxImportSource @oh-my-pi/pi-tui */
/**
 * Reactive overlay wrapper around {@link AccountManagerSelectorComponent} for `/account`.
 */
import { type JSXNode, signal } from "@oh-my-pi/pi-tui";
import { type Block, defineRolePainter, EMPTY_BLOCK } from "@oh-my-pi/pi-tui/term/paint";
import {
	type AccountManagerActionResult,
	type AccountManagerEventRow,
	type AccountManagerOptions,
	AccountManagerSelectorComponent,
} from "../../../modes/components/account-manager-selector";
import { boxRows, termOf } from "../../styles/panels/common";

export type { AccountManagerActionResult, AccountManagerEventRow };

interface AccountManagerTerm {
	readonly model: AccountManagerSelectorComponent;
	readonly version: number;
}

defineRolePainter("col", "omp.accountManager", (node, cx): Block => {
	if (cx.width < 6) return EMPTY_BLOCK;
	const { model } = termOf<AccountManagerTerm>(node);
	if (!model) return EMPTY_BLOCK;
	const inner = cx.width - 4;
	const content = ["", ...model.renderContent(inner, cx.theme), ""];
	return { rows: boxRows(cx.theme, model.title, content, cx.width) };
});

export type AccountManagerSelectorProps = Omit<AccountManagerOptions, "requestRender">;

export function AccountManagerSelector(props: AccountManagerSelectorProps): JSXNode {
	const version = signal(0);
	const model = new AccountManagerSelectorComponent({
		...props,
		requestRender: () => version.set(version() + 1),
	});
	return (
		<col
			role="omp.accountManager"
			gap="none"
			term={() => ({ model, version: version() })}
			onKey={key => model.handleKey(key)}
		>
			<text
				key="body"
				wrap="none"
				text={() => {
					version();
					return model
						.renderContent(100)
						.map(line => Bun.stripANSI(line))
						.join("\n");
				}}
			/>
		</col>
	);
}
