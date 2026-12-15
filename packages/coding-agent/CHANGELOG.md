# Changelog

## [Unreleased]

## [19.6.1-fork.2] - 2026-12-15

### Fixed

- Service-tier (`/fast`) OAuth requests now preserve the request's scoped block checks when recording deferred session affinity, so a model-tier-blocked default account still emits its fallover warning and records `fallover-blocked` in `/account`'s session log instead of `usage-ranking`.

## [19.6.1-fork.1] - 2026-12-15

### Changed

- Re-based the fork onto upstream v19.6.1.
- Re-homed the custom status-line account chip and the interactive `/account` overlay onto upstream's reactive UI (`ui/status/*`, `ui/overlays/panels/account-manager-selector.tsx`, and `packages/tui/src/theme/data/symbols.json`).
- Adapted the subagent auth bridge's fork pin/fallover/selection-policy methods onto upstream's declarative `remoteClass<AuthStorageProtocol>()` map, and integrated upstream's reset-fork inherited-prefix tracking, `toolApprovals`, and `deferReplay` into the fork's streaming chunked stats parser.

## [19.1.1-fork.3] - 2026-11-26

### Fixed

- An Anthropic request whose connection drops before any response after its whole body went out is retried once, not ten times: the same loss twice in a row means the request itself cannot get through, and the old budget left a session waiting minutes per turn.
- An Anthropic error after provider retries now ends with how many attempts were made and how long they took, e.g. `[2 attempts over 31s]`, instead of naming only the last attempt's timing.

## [19.1.1-fork.2] - 2026-11-25

### Fixed

- An error from a turn that ended after the next run had already started no longer shows as an error banner over the new run.

## [19.1.1-fork.1] - 2026-11-25

### Changed

- Re-based the fork onto upstream v19.1.1. The fork's in-checkout worktree clone guard is gone: upstream's native clone now leaves the destination and other worktrees out of the copy.

## [18.18.8-fork.1] - 2026-11-11

### Changed

- Re-based the fork onto upstream v18.18.8.

## [18.18.0-fork.1] - 2026-11-07

### Changed

- Re-based the fork onto upstream v18.18.0.

## [18.17.0-fork.1] - 2026-11-06

### Changed

- Re-based the fork onto upstream v18.17.0.
- `omp update` on a fork build now reports failures as errors and holds the install lock, like upstream's updater, so the background auto-update no longer exits the process when a fork release check fails.
- Subagent worker threads now see the fork's default-account and account-priority pins, fallover notices and account-selection journal, and can resolve credential-pool selections, through the shared auth bridge.

## [18.14.0-fork.1] - 2026-10-30

### Removed

- Removed the fork's auth-gateway user management: managed users and their tokens, ACL rules, credential pools, the admin and audit APIs, `omp auth-gateway user|pool|audit|tui`, the `/gateway` console, the `/settings` Gateway tab with its connection profiles, and the gateway user and usage block in `/usage`. `omp auth-gateway` is upstream's again (`serve`, `stdio`, `token`, `status`, `check`, scoped `--clients`); a gateway built from an earlier fork release keeps its `auth-gateway.db`, but this build no longer reads it.

### Changed

- Re-based the fork onto upstream v18.14.0.
- A `/v1/models` row that states its reasoning ladder in OpenRouter's shape (`reasoning: { supported_efforts, default_effort, mandatory }`, as aigw2 serves it) now goes through upstream's advertised-reasoning discovery: `discovery.advertisedReasoning: false` turns it off, `minimal` is no longer offered, and `mandatory` keeps thinking from being switched off. The omp auth-gateway's `thinking_efforts` field is no longer read.

## [18.12.2-fork.2] - 2026-10-21

### Fixed

- `git worktree add` in bash, `omp worktree add`, `/wt` and `github pr_checkout` no longer clone the checkout into a worktree path inside it, such as `.worktrees/<name>`. The clone copied the destination into itself until the path was too long (can1357/oh-my-pi#16076): on a Windows Dev Drive it ran past the bash timeout and left a directory thousands of levels deep, and a later `du` on that directory crashed omp with `panic(tokio-rt-worker): Stack overflow`. Such a worktree now gets a plain checkout; worktrees outside the checkout are still cloned.

## [18.12.2-fork.1] - 2026-10-19

### Changed

- Re-based the fork onto upstream v18.12.2. Upstream's scoped client tokens (`omp auth-gateway serve --clients=<file>`) work alongside the fork's managed users and pools: a client token is never an admin (management routes answer `403`), cannot read `/v1/usage` or `/v1/credentials/check`, and its requests are audited under the client's name.

## [18.9.2-fork.1] - 2026-10-12

### Changed

- Re-based the fork onto upstream v18.9.2. `omp update` on a fork build still installs from the fork's GitHub releases, now through upstream's verified binary installer, and the startup update check skips source checkouts and manager-installed copies as upstream's does. The auth gateway leaves `disabledProviders` out of `/v1/usage`, `/v1/credentials/check` and its model catalog while keeping the fork's ACLs, account pools and keyless `models.yml` models.
- The auth gateway serves upstream's OpenRouter routing variants (`openrouter/<id>:nitro`, `:floor`, dated ids) under the requested id; a model ACL deny rule on `<id>` also denies its variants.

## [18.6.1-fork.3] - 2026-10-11

### Fixed

- Models discovered through a custom `models.yml` provider (`discovery: openai-models-list` or `proxy`) now take the reasoning levels the endpoint advertises on `/v1/models`: OpenRouter's `reasoning.supported_efforts` (with `default_effort` and `mandatory`) or the omp auth-gateway's `thinking_efforts`. OpenAI-shaped rows send the chosen level as `reasoning_effort`. A gateway serving Claude Opus 5.5 under its own provider name now offers `max`. Before, `openai-models-list` stopped at `high` (at `xhigh` when the matched reference already sent `reasoning_effort`), and `proxy` offered `max` on OpenAI-shaped rows without sending any `reasoning_effort`.

## [18.6.1-fork.2] - 2026-10-09

### Changed

- Пакетный выпуск для aigw2: прокси аккаунта на запрос/refresh/device login, восстановление PKCE и передача SIGTERM встраивающему серверу. Бинарные артефакты этого выпуска не публикуются.

## [18.6.1-fork.1] - 2026-10-05

### Changed

- Re-based the fork onto upstream v18.6.1.

## [18.5.1-fork.1] - 2026-10-03

### Changed

- Re-based the fork onto upstream v18.5.1. The default-account and account-priority settings moved into upstream's settings registry, `omp auth-gateway` gained upstream's `stdio` action and `--trust-proxy-headers` flag alongside the fork's user/pool/audit/tui commands, and the `/usage` dashboard keeps the gateway user and usage summary on upstream's account-visibility layout.

### Fixed

- Claude models discovered from an omp auth gateway on a provider declared with `api: anthropic-messages` now offer the gateway's own reasoning levels, so Claude Opus 4.7+ shows `max` instead of stopping at `xhigh`.

## [18.3.0-fork.3] - 2026-09-24

### Added

- Speech (`tts`) and dictation (`stt`) models from OpenAI-compatible gateways now land in the `speech` and `dictation` roles: `models.yml` accepts `api: openai-speech` and `api: openai-transcriptions`, `openai-models-list` discovery routes Envoy AI Gateway rows by their advertised `/audio/speech` and `/audio/transcriptions` endpoints, and `discovery: proxy` maps omp auth-gateway `kind: tts`/`stt` rows to the gateway's `/v1/audio/*` routes.

### Changed

- Image, speech, and transcription models declared in `models.yml` no longer advertise chat token defaults (128K context / 16K output).

## [18.3.0-fork.2] - 2026-09-24

### Fixed

- Image models from OpenAI-compatible gateways now appear in the `image` role instead of the chat picker: `openai-models-list` discovery reads Envoy AI Gateway (`aigw`) `metadata` modalities, `models.yml` accepts `api: openai-images`, and `discovery: proxy` maps omp auth-gateway `kind: image` rows to image models served through the gateway's `/v1/images/generations`.

## [18.3.0-fork.1] - 2026-09-24

### Changed

- Re-based the fork onto upstream v18.3.0. The fork's default-account, account-priority, account-selection journal, and gateway pool-selection features now run on upstream's namespaced `AuthStorage` alongside upstream's per-account OAuth policies; `omp usage` shows both the configured default account and the policy line.

### Fixed

- Models discovered from an omp auth gateway (`discovery: proxy`) now offer the served model's own reasoning levels, so Claude Opus 4.7+ exposes `xhigh`/`max` instead of the generic `minimal`–`high` ladder.

## [18.2.9-fork.1] - 2026-09-23

### Added

- The auth gateway now serves upstream's non-chat modalities (`/v1/systemone`, `/v1/images`, `/v1/audio/speech`, `/v1/audio/transcriptions`, `/v1/embeddings`, `/v1/rerank`, `/v1/videos`) through the fork's access control: each has its own ACL route family, draws on the caller's account pool, and records an audit row.

### Changed

- Re-based the fork onto upstream v18.2.9, whose TUI components moved into `@oh-my-pi/pi-tui`. The gateway connection-profile editor is now injected into the settings selector and the status line resolves the active-account chip through its host, so both keep working from the relocated components.

## [19.6.1] - 2026-12-14

### Breaking Changes

- `/modelpreset switch` now sets `modelPreset`, the default preset for new sessions, instead of rewriting `modelRoles`. Sessions remember their preset by name, so saved preset edits apply when they resume. Presets override only the roles they specify: omitted roles fall back to `modelRoles`, `null` unsets a role, and `--config` takes precedence. Changes to preset-controlled roles or `defaultThinkingLevel` stay local to the session until you run `/modelpreset save`; config saves report these as unsaved preset edits, and resuming, forking, or rewinding warns about them ([#22741](https://github.com/can1357/oh-my-pi/pull/22741) by [@JustasMasiulis](https://github.com/JustasMasiulis)).

### Added

- Use `/modelpreset clear` or choose “no preset” in the picker to return to the configured role models and start new sessions without a preset ([#22741](https://github.com/can1357/oh-my-pi/pull/22741) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Replies now support callouts, collapsible details, tabs, columns, card grids, timelines, stat tiles, and trees. Inference markers stand out, file-and-line references are clickable, and diff blocks highlight changes line by line.
- `/precise` now follows up on suspected anomalies with measurements or diagnosis, checking whether a proposed action would affect running sessions, services, user data, or version history before proceeding.
- Click a pasted-text label in a sent Tern message to open the full text in the editor.
- Enable `wait.watchdog: true` to interrupt long waits when a background job or subagent goes quiet, no update reaches you, or completed results are waiting to be processed.
- Extensions can use `ctx.ui.searchSelect` to fetch options as users type and page through results. The `searchSelect` helper falls back to dialogs on RPC and ACP.

### Changed

- Subagents now edit a shared working tree. The main agent acts on each result as it arrives and builds and validates once per wave instead of having each subagent build separately.
- File moves and renames from Bash commands or eval cells now appear as a single move rather than a deletion and a write.
- Consecutive waits interrupted by background job output now appear in one card with all reported lines and the total wait time.
- Long sessions fork faster through `/fork`, `--fork`, and Tern. Resuming long sessions in the terminal is also faster, especially on Windows.
- The pull and merge request picker in `/review` and `/annotate code-review` now searches all open requests as you type, lets you load more results, and opens request numbers or pasted links directly ([#22760](https://github.com/can1357/oh-my-pi/issues/22760)).

### Fixed

- Old Homebrew kegs on macOS are now cleaned up during updates when `lsof` only reports stat warnings for other mounts, such as an unreachable Time Machine share, instead of being kept because of those unrelated warnings
- A keg is still kept when `lsof` warns about the mount that actually holds it
- SVG images embedded in replies stay sharp when zoomed in Tern.
- `/clear` now prevents earlier history from resurfacing during exit recovery, manual retries, or checkpoint restoration ([#22812](https://github.com/can1357/oh-my-pi/pull/22812) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Tern stays responsive as transcripts grow, including while tool output streams.
- Forking or navigating into a batch of tool calls now uses the active branch’s recorded results without pulling in answers from sibling branches. Outside the active branch, it uses the newest answer ([#22813](https://github.com/can1357/oh-my-pi/pull/22813) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Rewinding or branching a prompt now restores its original attachment sources in the draft without carrying over old notices. `/tree` summaries include the rewound prompt, even at the root, and `history://` cutoffs keep attachment notices with their originating prompt ([#22814](https://github.com/can1357/oh-my-pi/pull/22814) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Messages queued after a model switch now use the compaction shown in the composer before sending. Over-limit requests no longer attempt server-side compaction or retry with inlined images before compaction can recover.
- Approving a session-only `cfg://modelRoles` change no longer approves untouched roles assigned by project config or a project-defined preset.
- SDK sessions created without explicit settings no longer share preset changes. An SDK settings overlay bound to its own preset no longer inherits omitted roles from its parent session’s preset.
- Binary output from Bash commands no longer produces spurious image attachments ([#22744](https://github.com/can1357/oh-my-pi/issues/22744)).
- Pasting code with angle-bracketed types no longer triggers a false secret warning.
- Viewing a `/tan` tangent no longer shows the tangent’s own card at the end of its transcript.
- Composer predictions, `/btw`, recaps, handoff, auto-learn, and native compaction now preserve the conversation settings and context needed to reuse its prompt cache, including in Persistent mode and with External Thinking enabled. Persistent-mode forks and tangents also reuse the cache on their first request ([#22767](https://github.com/can1357/oh-my-pi/issues/22767)).
- Replanning todos no longer replaces the session title with an example title from the title-generation prompt.
- With `memory.backend: mnemopi`, the first `omp -p` or RPC prompt after startup now includes automatically recalled memories, and `recall` works on that first turn ([#22729](https://github.com/can1357/oh-my-pi/issues/22729)).

### Removed

- Removed the `out://` mid-turn reply channel and its `out.enabled` setting. The agent now replies in its final message.

## [19.6.0] - 2026-12-12

### Added

- Toggle `/precise` mode (exclusive with `/plan`, `/vibe`, and `/goal`) to automatically continue turns when Jev detects cut corners, up to 3 corrections before marking the session done.
- Choose `/effort persistent` or `--thinking persistent` on supported Codex models such as GPT-6.3 Astra for long-running work with a renewable task deadline.
- Read a file or directory at a Git revision with `git://show/<rev>:<path>`, without checking it out.
- Set `compat.uncachedInstructions: false` in `models.yml` for an OpenAI Responses proxy that rejects `developer` messages; GPT-6.2 and later then send system prompts in `instructions` ([#22716](https://github.com/can1357/oh-my-pi/pull/22716) by [@TatsukiMeng](https://github.com/TatsukiMeng))
- See each turn's time, tokens and cost under the answer that ends it in the terminal UI too (`4.0s · 3K tok · $0.02 this turn`), the same line Tern shows.
- Pick what usage lines show with `display.usage.items`: turn time, tokens and cost under a turn's last answer (the default), and each request's time, Δ, duration, input, output, cache, time to first token, speed and cost under it. Turn them all off with `display.usage.enabled`.

### Changed

- `display.usage.items` replaces `display.showTokenUsage` and `display.showTurnTime`; your existing values carry over. Usage Items is hidden in settings while Usage Lines is off.
- In Tern, `/tan` shows its card as soon as you send it, with animated dots until the tangent is named, instead of "Naming background tan…" and "Dispatched background tan …" lines in chat.
- `omp usage` and `/usage` now show one Google AI Ultra monthly allowance and list each model's share below it. The status line shows the account total.
- `/fast` and `/ultrafast` autocomplete now indicate when the current model has no matching speed tier
- Switching models with `/switch` or Alt+P now applies immediately, even when the context exceeds the new model's window. Compaction runs before your next message, starting with spotlight → shake (even below the idle compaction threshold when the new model would compact anyway), and you can dismiss it from the composer. Cancelling compaction no longer cancels the switch.
- In a terminal ask form, PgUp/PgDn now page through a question taller than the card before moving to the previous or next question ([#22645](https://github.com/can1357/oh-my-pi/pull/22645) by [@RiriAgent](https://github.com/RiriAgent)).
- The mouse wheel over a terminal ask form now scrolls a question taller than the card, then the transcript once the question's edge is reached ([#22646](https://github.com/can1357/oh-my-pi/pull/22646) by [@RiriAgent](https://github.com/RiriAgent)).

### Fixed

- The Agent Hub transcript viewer shows a duration for turns started by a `/skill:` or collab prompt.
- Codex request usage rows now count orchestration tokens, so their input, output and cache add up to the turn's totals and match its cost.
- Returning to an idle session or subagent view no longer times its next run without a prompt from the earlier prompt.
- Typing into a cold session no longer offers or starts Spotlight compaction for a Stencil account whose Spotlight access is unconfirmed: the pending-compaction chip shows the next method while omp checks access, then switches to Spotlight once access is confirmed
- <kbd>Home</kbd>/<kbd>End</kbd> in the Agent Hub now select the first/last agent in the roster and the first/last row in Activity ([#22675](https://github.com/can1357/oh-my-pi/issues/22675))
- Launches with `--append-system-prompt`, which Tern passes to every omp it starts, show the first frame right away instead of ~300 ms later
- ACP `tool_call` locations for edits carry the first changed line, so hosts such as Zed follow the edit instead of reopening the file at its first line ([#22551](https://github.com/can1357/oh-my-pi/pull/22551) by [@brainrake](https://github.com/brainrake))
- Magic keywords in a `/skill:` draft now glow in the sent skill card, as they do in a user bubble ([#22575](https://github.com/can1357/oh-my-pi/issues/22575)).
- A bash result saved to the session file no longer keeps the arguments of the programs the command started, so a token passed as `curl -H "Authorization: Bearer $(secret-tool lookup …)"` stays out of it, as other expanded values already did ([#22555](https://github.com/can1357/oh-my-pi/pull/22555) by [@tenko-labs](https://github.com/tenko-labs))
- HTML session exports now show text and images in skill prompts and other custom messages instead of raw JSON ([#22628](https://github.com/can1357/oh-my-pi/pull/22628) by [@Epiphany-Leave](https://github.com/Epiphany-Leave)).
- On Windows, `omp plugin marketplace add` and `update` of a git marketplace no longer fail with `EPERM` while antivirus software scans the fresh clone ([#22661](https://github.com/can1357/oh-my-pi/pull/22661) by [@coconutbird](https://github.com/coconutbird)).
- `omp -p` runs whose subagents ran on worker threads no longer exit with code 1 and "the event loop drained while it was still pending" while the last subagent session shuts down ([#22629](https://github.com/can1357/oh-my-pi/pull/22629) by [@Dangerboi](https://github.com/Dangerboi))
- A printed `tab.observe()` element now lists its states right after its role (`[5] checkbox checked=false "…"`), so the output's column cap cuts a paragraph-long label before a checkbox's `checked=false` ([#22652](https://github.com/can1357/oh-my-pi/pull/22652) by [@will-bogusz](https://github.com/will-bogusz))
- A Chromium the browser tool starts from an `app` executable path on omp's own profile now has printing off and no password-leak dialog, like managed Chromium ([#22653](https://github.com/can1357/oh-my-pi/pull/22653) by [@will-bogusz](https://github.com/will-bogusz))
- Thinking panels now hide placeholder-only reasoning, including `reasoning unavailable`, without hiding real thinking from the same reply.
- Idle compactions now show one expandable divider with the trigger and token counts, including when reopening older sessions.
- In Tern, consecutive reasoning summaries now share one timeline and timer instead of starting another “Thinking…” section.
- Shake no longer leaves `[shaken ~N tokens …]` placeholders inside past tool calls, which led models to repeat those calls with the placeholder as their input. A large tool input is now dropped together with its output, and sessions shaken by earlier versions show those inputs intact again.
- Fixed raw SSE diagnostics keeping large decoded stream chunks in memory through short captured lines and event names ([#22612](https://github.com/can1357/oh-my-pi/pull/22612) by [@brendangreenley](https://github.com/brendangreenley)).
- Waking a parked subagent in the same process no longer brings hidden skills back into its prompt ([#22610](https://github.com/can1357/oh-my-pi/pull/22610) by [@shgew](https://github.com/shgew)).
- `find` reserves time to verify matches when the keyword scan or ranking stalls, and checks the strongest candidates first ([#18335](https://github.com/can1357/oh-my-pi/issues/18335), [#18853](https://github.com/can1357/oh-my-pi/issues/18853), [#22613](https://github.com/can1357/oh-my-pi/pull/22613) by [@Dave3991](https://github.com/Dave3991)).
- Shake, spotlight, smolscan, and per-turn pruning now trim history behind an OpenAI remote compaction when the active model reads that history instead of replaying the remote compaction.
- MCP OAuth logins now request the scope named by the server's `WWW-Authenticate` challenge (such as `offline_access`) over the resource's `scopes_supported`, so the login can be refreshed ([#22631](https://github.com/can1357/oh-my-pi/pull/22631) by [@loup-peluso](https://github.com/loup-peluso)).
- `/ultrafast` and a configured `ultrafast` tier now fall back to Fast on models such as GPT-6.3 Astra. `/ultrafast` reports the fallback instead of saying Ultrafast is enabled.
- rejected `/fast` and `/ultrafast` commands now fail instead of reporting success to ACP hosts
- An MCP OAuth login that expired without a refresh token, or whose refresh its authorization server refused, is no longer sent: the server is connected without credentials and a warning names the reason and `/mcp reauth`; a server that then refuses reports the login as needing renewal ([#22633](https://github.com/can1357/oh-my-pi/pull/22633) by [@loup-peluso](https://github.com/loup-peluso)).
- Closing one session under a supervisor that kills its process tree (such as Paseo) no longer takes down the shared omp daemon that other sessions use, and closing a session after its daemon connection was lost no longer fails with "Session lease daemon connection was lost" ([#22618](https://github.com/can1357/oh-my-pi/issues/22618))
- Removed `KEY=value` environment-assignment guessing from pasted secret detection; pasting now flags only known credential patterns, connection-URL passwords, and standalone high-entropy tokens.
- Tern shows compaction results once, on the token divider. Model switches, speed changes, tool toggles and settings saves no longer repeat what’s on screen. Command output and warnings stay readable in chat.
- Terminal program status (OSC 7501) and the title now report `working` as soon as you submit a prompt, instead of after its preparation finishes, and return to `idle` if the prompt is cancelled or fails before the turn starts ([#22637](https://github.com/can1357/oh-my-pi/issues/22637)).
- Provider warnings from a subagent’s task completion probe now identify the subagent’s session instead of its parent’s ([#22609](https://github.com/can1357/oh-my-pi/pull/22609) by [@shgew](https://github.com/shgew)).
- An `eval` cell that moved to the background no longer keeps its spinner turning, and the terminal repainting, after the call returns; finished tool cards always draw still ([#22585](https://github.com/can1357/oh-my-pi/pull/22585) by [@glowingsteam](https://github.com/glowingsteam)).
- Fixed queued ACP prompts hanging when their session is closed ([#22599](https://github.com/can1357/oh-my-pi/pull/22599) by [@jorgoose](https://github.com/jorgoose)).
- Fixed the status line usage segment staying blank on an idle session after switching model or account while a usage fetch was still running, until the next event or usage poll (none with `usage.refreshInterval` off) ([#22596](https://github.com/can1357/oh-my-pi/pull/22596) by [@jorgoose](https://github.com/jorgoose))
- Fixed a hidden goal-continuation turn sometimes starting while the exit prompt asks whether to remove this session's worktrees, writing into a worktree about to be removed ([#22597](https://github.com/can1357/oh-my-pi/pull/22597) by [@jorgoose](https://github.com/jorgoose))
- Fixed background `/compact handoff` summaries being discarded when threshold auto-compaction starts during generation ([#22600](https://github.com/can1357/oh-my-pi/pull/22600) by [@jorgoose](https://github.com/jorgoose)).
- Fixed an abort during the short delay before a TTSR retry leaving the TTSR abort flag set, so a later unrelated abort was treated as a silent TTSR rewind ([#22601](https://github.com/can1357/oh-my-pi/pull/22601) by [@jorgoose](https://github.com/jorgoose))
- A running session now uses an MCP OAuth login stored by another omp process (for example `/mcp reauth` in another terminal) on its next connect, instead of connecting without an `Authorization` header until it restarts ([#22632](https://github.com/can1357/oh-my-pi/pull/22632) by [@loup-peluso](https://github.com/loup-peluso)).
- ACP sessions now pick up rule and context-file edits made while `omp acp` runs; each `session/new`, `session/load` and `session/fork` reads them from disk ([#22627](https://github.com/can1357/oh-my-pi/pull/22627) by [@nick-maderight](https://github.com/nick-maderight))
- A session no longer keeps running after the `yield` that completes a workpool batch: it ends the run, as the task executor already did ([#22554](https://github.com/can1357/oh-my-pi/pull/22554) by [@Dangerboi](https://github.com/Dangerboi))
- In `/btw` questions and follow-ups, you can see pasted images instead of raw attachment tags and local file paths ([#22724](https://github.com/can1357/oh-my-pi/pull/22724) by [@wolfiesch](https://github.com/wolfiesch))

### Removed

- Removed the `read` tool's `rev` parameter; read files at a revision with `git://show/<rev>:<path>` instead.
- `/fast` and `/ultrafast` now update the model indicator in Tern without a redundant popup. Unsupported speeds show a warning instead, with `/fast on` suggested when available.
- Charts and SVG figures now draw their six series colors (`--c1`…`--c6`) distinct in every theme; in themes such as `mahogany` and `onyx` the first two series of a stacked bar no longer share one color ([#22605](https://github.com/can1357/oh-my-pi/issues/22605))

## [19.5.1] - 2026-12-11

### Added

- Added the CoralBricks subscription provider (`coralbricks-subscription`) for DeepSeek V4.1 Flash Value, DeepSeek V4.1 Flash Abliterated, and Amazon Ergo 1.0 Value. Its one-at-a-time plan limit defaults per subscription credential across omp processes in a config root, best-effort when the shared slot broker is unavailable ([#22493](https://github.com/can1357/oh-my-pi/pull/22493) by [@iamtimmy](https://github.com/iamtimmy))
- Use `omp -p --output-schema <json|path>` to return a schema-valid result from a headless run, even with `--no-tools`. Text mode prints only the result JSON. Validation is strict by default; use `--output-schema-mode permissive` to opt out of strict mode. The run exits with code 4 if it produces no valid result ([#22397](https://github.com/can1357/oh-my-pi/pull/22397) by [@Dangerboi](https://github.com/Dangerboi)).
- Press Escape before a turn produces any output to withdraw it and restore the prompt to the editor without leaving an empty interrupted turn.
- Large `read` results on Google AI Ultra Gemini 4 Carbon now use Snapcompact frames on the direct Google Interactions endpoint when `snapcompact.toolResults` is enabled ([#22401](https://github.com/can1357/oh-my-pi/pull/22401) by [@will-bogusz](https://github.com/will-bogusz)).
- Set `mnemopi.denseMinCosine` to control the minimum cosine similarity for vector-only memory recall. It overrides both `MNEMOPI_DENSE_MIN_COSINE` and the model default ([#21805](https://github.com/can1357/oh-my-pi/issues/21805)).
- JavaScript eval cells can cancel individual tool calls with `tool.<name>(args, { signal })` without stopping the cell or its other calls. Cancellation also stops a running shell command, and an already-aborted signal prevents the call from starting ([#22369](https://github.com/can1357/oh-my-pi/pull/22369) by [@gregheerkens](https://github.com/gregheerkens)).
- Inspect repositories with `git://status`, `git://log`, and `git://` diff ranges (`..` and `...`), with `?stat=1` and `?path=` filters. Use `read` with `rev` to inspect files or directories at a Git revision without checking it out ([#22495](https://github.com/can1357/oh-my-pi/pull/22495) by [@asuffield](https://github.com/asuffield), [#22497](https://github.com/can1357/oh-my-pi/pull/22497) by [@asuffield](https://github.com/asuffield)).

### Changed

- The Max In-Flight Requests settings editor shows a provider's plan limit, refuses a value above it, and says that clearing your limit keeps the plan limit. Step summaries skip plan-capped providers the same way they skip providers you capped ([#22493](https://github.com/can1357/oh-my-pi/pull/22493) by [@iamtimmy](https://github.com/iamtimmy))
- Hashline edit errors show surrounding lines that can be used immediately to retry the edit. An edit header with no operations now lists the supported operation forms.
- `git://diff` and `git://commit` now preserve patches for large files and save patches larger than 64 KiB to `local://<N>.log` ([#22496](https://github.com/can1357/oh-my-pi/pull/22496) by [@asuffield](https://github.com/asuffield)).

### Fixed

- Separated the automatic thinking marker from the resolved thinking-level icon in the status line ([#22512](https://github.com/can1357/oh-my-pi/pull/22512) by [@akainth015](https://github.com/akainth015)).
- Corrected the environment variable guide: `PI_NO_SYNC_OUTPUT` disables synchronized terminal output only when set to `1`, and unused terminal flags are no longer listed ([#22538](https://github.com/can1357/oh-my-pi/pull/22538) by [@eggpeat](https://github.com/eggpeat)).
- When a response stream stalls, recovery now preserves text already shown and discards unfinished tool calls ([#22511](https://github.com/can1357/oh-my-pi/pull/22511) by [@yeongjunyoo](https://github.com/yeongjunyoo)).
- On macOS, Homebrew upgrades initiated by omp retain older versions to protect active sessions. Later upgrades try to remove unused versions according to Homebrew cleanup preferences. If cleanup is deferred, close sessions using older versions before running `brew cleanup can1357/tap/omp` ([#22529](https://github.com/can1357/oh-my-pi/pull/22529) by [@AbyssSkb](https://github.com/AbyssSkb)).
- The status line’s `cache_hit` rate now reflects only the main agent’s assistant turns since the most recent compaction or reset, excluding auxiliary and subagent calls ([#22366](https://github.com/can1357/oh-my-pi/issues/22366)).
- Headless runs with `-p --wait-async` now wait for shell jobs with a finite timeout so the model receives their results. Without the flag, those jobs remain observe-only ([#22422](https://github.com/can1357/oh-my-pi/issues/22422)).
- Observe-only background jobs no longer invalidate a subagent’s completed `yield`. Running-job notices now list only jobs that keep the run open ([#22457](https://github.com/can1357/oh-my-pi/pull/22457) by [@Dangerboi](https://github.com/Dangerboi)).
- Structured subagent reminders now identify the final chance to submit a complete `yield`, explain when workpool workers must return a keyed item, and clarify strict-mode requirements in task and `yield` retries ([#22456](https://github.com/can1357/oh-my-pi/pull/22456) by [@Dangerboi](https://github.com/Dangerboi)).
- When a subagent run reopens, newly yielded sections can replace its previous result. Finalizing without data no longer pulls in sections from before that finalization ([#22458](https://github.com/can1357/oh-my-pi/pull/22458) by [@Dangerboi](https://github.com/Dangerboi)).
- The setting to hide thinking blocks now also hides them while responses stream ([#22414](https://github.com/can1357/oh-my-pi/issues/22414)).
- Session titles made from leaked model control tokens are discarded and regenerated on the next turn ([#22502](https://github.com/can1357/oh-my-pi/pull/22502) by [@Xytronix](https://github.com/Xytronix)).
- URL reads no longer launch a headless browser when `browser.enabled` is off ([#22403](https://github.com/can1357/oh-my-pi/issues/22403), [#22427](https://github.com/can1357/oh-my-pi/pull/22427) by [@Yahiro025](https://github.com/Yahiro025)).
- HTML session exports now show Python code and output in the transcript, with searchable code previews in the sidebar ([#22531](https://github.com/can1357/oh-my-pi/pull/22531) by [@Epiphany-Leave](https://github.com/Epiphany-Leave)).
- Non-interrupting stream rules now fire on retried tool calls when the original turn failed, such as after a rate limit ([#22484](https://github.com/can1357/oh-my-pi/pull/22484) by [@Xytronix](https://github.com/Xytronix)).
- `history://current` and `history://current/full` now honor `?detail=`, `?budget=`, and `?turns=` just like `history://<id>`. Invalid `?detail=` values now report the supported kinds and levels ([#22441](https://github.com/can1357/oh-my-pi/pull/22441) by [@wolfiesch](https://github.com/wolfiesch)).
- Experimental context rollover now preserves the original request alongside later user corrections and cancellations that are still in the retained conversation ([#22429](https://github.com/can1357/oh-my-pi/pull/22429) by [@vgy789](https://github.com/vgy789)).
- When a setting changes a tool’s parameters mid-session, the tool catalog in the system prompt now updates to match. This includes Gemini’s default configuration ([#22509](https://github.com/can1357/oh-my-pi/pull/22509) by [@Xytronix](https://github.com/Xytronix)).
- ACP sessions closed in plan mode now reopen in ACP with the model and effort used before planning. Opening the same session in the terminal UI resumes it in plan mode ([#22426](https://github.com/can1357/oh-my-pi/pull/22426) by [@antiquelooper](https://github.com/antiquelooper)).
- The task tool’s agent list now shows each agent’s configured model override or frontmatter model, including fallback candidates in order ([#22485](https://github.com/can1357/oh-my-pi/pull/22485) by [@Xytronix](https://github.com/Xytronix)).
- Switching models now respects the new model’s Snapcompact frame rules even when both models use the same primary frame size ([#22399](https://github.com/can1357/oh-my-pi/pull/22399) by [@will-bogusz](https://github.com/will-bogusz)).
- Structured subagent results preserve JSON-looking strings as written when the schema already accepts them ([#22397](https://github.com/can1357/oh-my-pi/pull/22397) by [@Dangerboi](https://github.com/Dangerboi)).
- The model frontier chart no longer plots TEE and Vertex AI MaaS routes as duplicate models. Workers and the main thread now report consistent intelligence and speed ratings when providers classify the same model ID differently ([#22431](https://github.com/can1357/oh-my-pi/pull/22431) by [@wolfiesch](https://github.com/wolfiesch)).
- Failed ACP `session/prompt` requests now include the provider’s error message, such as a usage-limit or invalid-model error ([#22407](https://github.com/can1357/oh-my-pi/issues/22407)).
- Approving a plan and compacting context now uses the model selected under “continue with” even when planning did not use a dedicated `plan` model ([#22392](https://github.com/can1357/oh-my-pi/issues/22392)).
- RPC `select` prompts for tool approvals now include `approval: true` so headless hosts can display them as permission requests ([#22046](https://github.com/can1357/oh-my-pi/issues/22046), [#22406](https://github.com/can1357/oh-my-pi/pull/22406) by [@sachinsingh018](https://github.com/sachinsingh018)).
- Hindsight now preserves the final turns when a session ends during a memory write and retries the save on the next start. `full-session` mode updates the existing session document, while `last-turn` mode saves the final turns separately ([#22024](https://github.com/can1357/oh-my-pi/issues/22024)).
- Sessions and advisors that switch to a fallback model during a long tool loop now return to the primary model on the next turn after its cooldown ends, without requiring a new prompt ([#22363](https://github.com/can1357/oh-my-pi/pull/22363) by [@sjawhar](https://github.com/sjawhar)).
- In Tern, pressing Escape twice opens rewind with the latest item selected, even if you quickly press Escape a third time.
- Saved `wait` results no longer include live bash widgets, which can contain text from intermediate pipes ([#22556](https://github.com/can1357/oh-my-pi/issues/22556)).
- Fixed first-turn memory auto-recall (Hindsight, Mnemopi) searching the injected skill instructions instead of what you typed after `/skill:<name>` ([#22543](https://github.com/can1357/oh-my-pi/issues/22543))

## [19.5.0] - 2026-12-11

### Breaking Changes

- Use `@int:` (Integrations) in place of `@mcp:` and rename the theme symbol `mention.mcp` to `mention.integration`.

### Added

- Select Computer use or Browser via `@computer`, `@browser`, or `@int:` and send your prompt to enable it for the session.
- Right-click a running or queued job in Tern’s working row to view its details or cancel it individually.
- Recover from repeated reasoning-only refusals by trying configured fallbacks, then retrying once at a lower reasoning effort when available, without sharing tool output with another model. The next tool round uses the original effort.
- Use `/handoff --local` to save a reviewable brief for a fresh session in the same workspace, even if the provider refuses or is offline. The brief includes the task, tool outcomes, and paths referenced by tool calls, but excludes assistant reasoning and raw tool output.
- Opt in to Save Refused Requests under Settings → Providers → Privacy (`providers.anthropic.dumpRefusals`) to save refused Claude requests and partial replies to `~/.omp/logs/http-400-requests/`. Each report shows response events in order, with timing and token counts; raw payloads are kept in a separate private log.
- Run slash commands and subcommands without sending your draft. Enter runs the selected command, and Tab completes a command name or runs the highlighted subcommand.
- Move a Tern session with the folder picker in the composer, which runs `/move` for the selected directory.
- Enable `providers.webSearchProviderChoice` to let the model select a configured search engine for each `web_search` call. If the selected engine fails, the call reports the failure instead of falling back ([#21775](https://github.com/can1357/oh-my-pi/pull/21775) by [@Xytronix](https://github.com/Xytronix)).
- Inspect the shared context given to newly spawned subagents by expanding it above their assignments.
- Follow running `/tan` tangents in live Tern cards without interrupting the main conversation. Cards show current activity, then the full report with duration, token usage, and cost. Click a card header to message the tangent directly; its reply appears in a separate card without waking the main agent.

### Changed

- Tern renders streamed images at their final size as soon as they appear and places consecutive images side by side.
- Prompt-cache warming now uses only known low-cost refreshes: first-party Anthropic pre-warming and one-token Amazon Bedrock Converse requests. OpenRouter, gateways and proxies, Factory Droid, and Bedrock’s Anthropic Messages routes let their caches expire instead. If an Anthropic endpoint rejects pre-warming, OMP stops refreshing rather than replaying the request.
- The `cache` indicator assumes a five-minute prompt-cache lifetime when the model declares none. For Claude subscriptions, `providers.anthropic.cacheKeepalive` is now on by default: while it keeps the cache warm, OMP skips its own refresh requests and does not compact on resume.
- Idle compaction (`compaction.idleEnabled`) is now on by default. After the prompt cache goes cold, sessions over 200K tokens compact before the next prompt using Spotlight, or shake if Spotlight is unavailable. Compaction labels identify the method and mark cold resumes with a snowflake or `[cold]` in ASCII. Disable idle compaction under Settings → Context → Idle Compaction.
- Removed the “Carry Foreign Reasoning to Claude” setting. Tool results no longer include notes from another model’s reasoning, and archived reasoning is excluded from Claude’s history and archive tools and from SDK profiler display snapshots. Saved transcripts and native reasoning replay are unchanged.
- Returning from a subagent updates only new or changed messages in the main transcript instead of redrawing the conversation.
- File mentions and path completion no longer suggest OS metadata files such as `.DS_Store`, AppleDouble sidecars, `Thumbs.db`, and `desktop.ini`.
- The default edit mode is now `sloppy`. Start edits with `@@:open path`; pair `@@:find` with `@@:rep` for one match or `@@:repn` for all matches, or use `@@:before` and `@@:after` to insert text. Edit bodies use raw source text; escape literal header lines with a leading backslash.
- Tern’s wait consoles show the current shell step, or the last completed step, instead of a clipped copy of the script.
- `/tan` output identifies tangents by name rather than job ID.
- Imports from Claude Code, Codex, and Antigravity display recorded calls as native OMP tool cards, with details such as exit codes, line numbers, and diffs. Imported plans become session todos, and Claude Code `!` commands appear as bash executions with their recorded output.
- Import pickers now work like `--resume`: they show sessions from the current folder by default, and Tab switches to sessions from all projects.
- `--from-codex` supports newer Codex sessions, including code-mode scripts displayed as `eval` cards and replies recorded only as turn items.
- Imported Codex and Claude Code sessions no longer display injected context and notifications as your prompts, but the model still receives them. Claude Code slash commands run with arguments are displayed as `/name args`.
- `/move` changes the directory of an empty session without adding a transcript notice.
- Tern and the terminal show readable summaries of eval helper calls, including targets, results, and errors. Tern also supports expandable result details and shows phases and agents the cell is waiting on.
- `omp mv` supports moves across filesystems and, with a compatible daemon, pauses and resumes live sessions at the new location without stopping their processes. Moves still work without daemon coordination.
- Install scripts and automatic WebKit installation verify Stencil’s signed release manifest and use its checksums to validate downloads. Install scripts now require `openssl` on macOS and Linux ([#22419](https://github.com/can1357/oh-my-pi/pull/22419) by [@H4vC](https://github.com/H4vC)).
- Search ranking, table charts, parallel-task planning, and memory recall use fewer input tokens in judge requests.
- The judgment cache uses about one-third as much disk space and retains the newest 10,000 answers per question across judge models. Existing caches migrate automatically in the background.
- The jobs sheet follows output redirected to a file or pipe. You can pin an output source from the menu and switch back with Follow live.
- Tern’s rewind page shows branch counts on the turns where conversations fork and lets you compare branches side by side. At a fork, Left and Right stay within its branches. Up and Down let you select individual messages, reasoning blocks, reply text, or tool calls; rewinding keeps the selected item and any corresponding tool results, while later content stays on the old branch.

### Fixed

- Rewind shows alternate branches even when a reminder or model change was recorded between turns.
- The browser side panel honors the installing OMP instance’s `PI_CONFIG_DIR`, `PI_NATIVES_DIR`, and `XDG_*_HOME` paths even when the browser starts without your shell profile. This preserves existing logins and prevents duplicate native add-ons that macOS may block ([#22524](https://github.com/can1357/oh-my-pi/issues/22524)).
- The model picker reports “pricing unknown” rather than “free” for Cursor models without a known rate ([#22528](https://github.com/can1357/oh-my-pi/issues/22528)).
- Unranked `find` matches preserve source indentation, including tabs when copying snippets in Tern.
- `--from-codex` imports compressed `.jsonl.zst` session logs.
- Manual and automatic shakes preserve the visible chat history while reducing the context sent to the model. Switching models checks whether compaction is needed before the next prompt, automatic compaction shows progress immediately, and repeated auto-shakes no longer briefly freeze the terminal.
- Local text prediction no longer crashes while compiling shaders on macOS 27.
- Failed requests show a single error in Tern, including when retries are exhausted.
- Backspace at the start of a Tern draft removes its `?`, `!`, or `$` mode chip.
- Table charts interpret scores such as `24/24` consistently even when row labels contain slashes, and no longer plot unrelated quantities on the same axis.
- On macOS, Antigravity CLI imports preserve session titles and hide auxiliary conversations even when `agy` is not running ([#22434](https://github.com/can1357/oh-my-pi/pull/22434) by [@wolfiesch](https://github.com/wolfiesch)).
- `omp mv` finishes in seconds rather than minutes on large session stores.
- Chat text preserves shell and template interpolations such as `${a}-${b}` instead of rendering them as math.
- Reduced UI stalls during model selection, request preparation with browser tools enabled, judge and background-job activity, and extension provider synchronization.
- Selecting a background job step that redirects output to a file shows the file’s live output instead of “No output yet.”
- Reduced UI stalls when checking long conversations for secrets or processing tool output with Spotlight.
- Fixed UI freezes when opening large sessions or resuming long sessions with background agents.
- OMP no longer freezes when another process locks the judgment cache.
- Syntax highlighting no longer freezes the UI on large Git diffs.
- `/force` reports when the current model cannot force a tool (including Claude Opus 5.5 and Sonnet 5.5), and eager todos use a reminder instead of claiming a forced call ([#22468](https://github.com/can1357/oh-my-pi/issues/22468)).
- On Windows, headed managed Chromium (`headed: true`) opens a visible desktop window instead of a hidden one ([#22459](https://github.com/can1357/oh-my-pi/issues/22459))

## [19.4.11] - 2026-12-10

### Breaking Changes

- A `disabledExtensions` list in a project config or a `--config` file now adds to the global list instead of replacing it, so an extension disabled globally stays disabled there unless that layer lists it in `enabledExtensions`; `disabledExtensions: []` still clears it ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))
- SDK: `cfgDisabledExtensions` is now the read-only effective list; write `cfgDisabledExtensionList` instead ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))

### Added

- Import Antigravity CLI (`agy`) conversations with `omp --from-agy` or `/resume @agy`: prompts, replies, thinking, tool calls with their results, images, agy's compactions, and the agy model and effort carry over ([#22386](https://github.com/can1357/oh-my-pi/pull/22386), with [#21005](https://github.com/can1357/oh-my-pi/pull/21005) by [@wtfsayo](https://github.com/wtfsayo))
- Caption each tool-calling step in one plain-English line above its usage metrics with `display.stepSummaries`, written by the `tiny` model role from the step's text, tool calls, and results ([#17456](https://github.com/can1357/oh-my-pi/pull/17456) by [@wolfiesch](https://github.com/wolfiesch))
- `enabledExtensions` setting: keeps an extension on even where another config layer disables it, e.g. a project re-enabling a global disable ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))

### Changed

- `omp update`, auto-update and the update notice install only builds whose signed build manifest verifies against Stencil's release key, taking the file's size and checksum from that manifest; a build without one is refused ([#22420](https://github.com/can1357/oh-my-pi/pull/22420) by [@H4vC](https://github.com/H4vC))
- `omp update --force` no longer downgrades to an older build than the one running ([#22420](https://github.com/can1357/oh-my-pi/pull/22420) by [@H4vC](https://github.com/H4vC))

### Fixed

- `/tree` (entry list and Branches graph), `/rewind` and `/resume` no longer grow one lane or nesting level per rewind: side branches close before the line they left continues at its own depth, and graphs or `/rewind` branch columns wider than the sheet show the ones around the selection with the rest behind `…`
- `/fork` inside Tern during a session's first turn opens the fork in a new pane instead of aborting the turn and forking in place; `/fork pane|window` in a multiplexer no longer launches the fork on a session file that was not written yet
- Local ONNX title models (e.g. LFM2.5 230M) load again instead of failing with `Cannot access 'worker' before initialization` (shown minified as `'l'` in release builds)
- `/extensions` no longer copies a project's `disabledExtensions` into the global config when an item is toggled; an item another config layer disables or re-enables shows why its switch is blocked instead of silently doing nothing ([#22389](https://github.com/can1357/oh-my-pi/pull/22389) by [@H4vC](https://github.com/H4vC))
- Fixed images and charts in Windows Terminal looking squashed and blurry when the profile sets a custom cell width or height (`font.cellWidth` / `font.cellHeight`); `/debug` terminal info shows the cell size images are laid out in ([#22385](https://github.com/can1357/oh-my-pi/pull/22385) by [@nszceta](https://github.com/nszceta)).

## [19.4.10] - 2026-12-09

### Breaking Changes

- The Bash tool no longer accepts `async`. Use `cmd &` to return immediately; `notify` watches output without backgrounding the command. Bash and eval now share a 60-second foreground window, and `async.enabled`, `bash.autoBackground.*`, and `eval.autoBackground.*` have been removed.
- The `bash.reapBackground` setting has been removed. Interactive sessions stop unregistered shell children at session end, even with `nohup`. Non-interactive sessions do not clean up external children or expose `o2ctl services`; work inside the embedded shell still ends with the host.
- Extension widgets and `onTerminalInput` listeners are scoped to a conversation. Register them again in `session_switch` when `/new`, `/resume`, `ctx.newSession`, or `ctx.switchSession` changes conversations. Forks, branches, and cancelled switches keep existing registrations ([#22277](https://github.com/can1357/oh-my-pi/pull/22277) by [@asuffield](https://github.com/asuffield)).

### Added

- Added `task.agentCacheRetentionOverrides` to set `providers.cacheRetention` per spawned agent by exact name (for example `reviewer: short` while the main session stays on `auto`); the entry also covers that agent's cache warming and cold revive, and is not inherited by its own children ([#22154](https://github.com/can1357/oh-my-pi/pull/22154) by [@ZiwayZhao](https://github.com/ZiwayZhao))
- Added `composer.predictionTimeoutMs` (default 15000): how long a composer prediction may take before it is abandoned, for slow providers where the built-in 15 seconds was too short ([#22244](https://github.com/can1357/oh-my-pi/issues/22244), [#22337](https://github.com/can1357/oh-my-pi/pull/22337) by [@thekitaev](https://github.com/thekitaev))
- Import a saved Claude Code conversation into a specific checkout without starting a model turn with `omp session import-claude <transcript.jsonl> --cwd <dir>` ([#22184](https://github.com/can1357/oh-my-pi/pull/22184) by [@redfellow](https://github.com/redfellow)).
- Added the `browser.relayBrowser` setting: `omp browser-relay install` and `chill` act on the browser it names instead of always on Google Chrome, and Helium joins the supported browsers ([#22311](https://github.com/can1357/oh-my-pi/pull/22311) by [@peterrauscher](https://github.com/peterrauscher))
- Added `hindsight.conversationTags` to label synced Hindsight conversations without changing manual memory writes or recall ([#22282](https://github.com/can1357/oh-my-pi/pull/22282) by [@jerviscui](https://github.com/jerviscui)).
- Added `task.maxIdleAgents` to limit how many finished subagents stay in memory. The default is 16; older idle agents are parked and restored when messaged. Set it to `0` to remove the limit.
- RPC sessions emit `advisor_catchup_start` with advisor names and `advisor_catchup_end` when a turn boundary waits for advisor review.
- Enable `dev.perfSampling` (off by default) to capture CPU hotspots and event-loop stalls during agent runs. Use `/perf [days]` to inspect the results, with charts in Tern.
- Background shell commands started with `&`, including `nohup` or `disown`, get job IDs. Use `wait` for completion and new output, or browse and search `proc://` for job status and output streams ([#22315](https://github.com/can1357/oh-my-pi/pull/22315) by [@alphastorm](https://github.com/alphastorm)).
- `tab.waitForText` accepts regular expressions against rendered page or selector text, and `tab.goto` accepts URLs relative to the current page.
- `pi.registerProvider` accepts a `credentials` source for externally refreshed OAuth logins alongside locally stored accounts.
- Set `statusLine.segmentOptions.path.truncate` to `end` to keep the beginning of a shortened path. The default, `start`, still keeps the end ([#22152](https://github.com/can1357/oh-my-pi/pull/22152) by [@ZiwayZhao](https://github.com/ZiwayZhao)).
- `web_search` supports Google Search grounding with a Google AI Ultra login (`google-ai-ultra`).
- `omp collab list --json` reports `inputKind` (`approval`, `ask`, or `dialog`) while the host is waiting for input ([#22028](https://github.com/can1357/oh-my-pi/pull/22028) by [@alphastorm](https://github.com/alphastorm)).
- `generate_image` can use an Antigravity CLI login as a fallback after API-key image providers.
- ACP clients receive live notifications when automatic model retries start and end ([#21955](https://github.com/can1357/oh-my-pi/issues/21955), [#22172](https://github.com/can1357/oh-my-pi/pull/22172) by [@wufei-png](https://github.com/wufei-png)).
- Added `omp spot` to rank and highlight lines in a file or piped input using Stencil Spotlight. Use `--query` to rank for a goal, `--json` for raw scores, and `--name` to label input.
- Added `omp render-system` to inspect the system prompt for a fresh session or pipe it into `omp spot`. It supports print mode, model and template selection, context exclusions, and viewing individual or all tool prompts.
- Added `omp mv --virtual` to transfer sessions, prompt history, and recaps after moving a project directory yourself. Existing sessions at the destination are preserved.

### Changed

- In ask swipe decks, use `↑` or `k` to attach a note to a card, `s` to skip, and `↓` to revisit the previous card without losing its answer. Tern also lets you preview cards by hovering over the navigation dots and jump to them by clicking.
- `/shake` elision and shake or Spotlight compaction now move older thinking blocks to the `local://` spill while preserving recent thinking and blocks the provider replays natively.
- Running Bash and eval jobs show their latest output and elapsed time below the working row. In supported Tern versions, click a row or use `/jobs` to open the jobs sheet; the tray now shows only agents.
- Bash sets `PYTHONUNBUFFERED` only for the Python program it launches, not for other commands or that program’s children. Use `unset PYTHONUNBUFFERED` to disable it.
- `/compact` suggests `spotlight` only for Stencil accounts with confirmed access. Completion can check access once if it is unknown; OMP processes share the result, remembering access until login expires and refusals for six hours.
- Spotlight ranks long inputs without clipping individual lines, rejects requests over 32 MiB before upload, and lets `find` rank filenames beyond its initial shortlist.
- Spotlight groups repeated lines without hiding changed values and shows the full passage on a narrower follow-up, even when switching between `read` and Bash.
- Large arrays and deeply nested values in tool arguments and JSON results now use compact, indexed previews.
- Browser selector waits without an explicit timeout fail sooner when nothing matches. Browser errors identify obstructing elements when applicable and suggest `waitUntil: "domcontentloaded"` when a page never finishes loading.
- `/modelpreset` opens on the active preset and filters as you type ([#22210](https://github.com/can1357/oh-my-pi/issues/22210)).
- `/annotate` on a local file inserts only `path:line — note` entries instead of the full file ([#22158](https://github.com/can1357/oh-my-pi/issues/22158)).
- `/session` counts provider calls even when the provider reports no token usage ([#22200](https://github.com/can1357/oh-my-pi/issues/22200)).
- Mounted tool commands accept `--help` alongside invocation arguments, space-separated boolean values such as `--comments false`, and JSON objects for map parameters ([#22234](https://github.com/can1357/oh-my-pi/issues/22234), [#22307](https://github.com/can1357/oh-my-pi/issues/22307)).
- Mounted extension commands can receive the current shell directory through parameters marked `"x-omp-path": "cwd"` and exempt remote paths from local checks with `"x-omp-path": false` ([#22234](https://github.com/can1357/oh-my-pi/issues/22234)).
- `omp size-bench` runs all models concurrently by default; use `--par` to limit concurrency.
- Prewalk lets the planning model inspect the code before asking for a plan, including on `/prewalk restart` and automatic prewalk runs.

### Fixed

- Fixed extension `mode_changed` handlers getting `busy` from `ctx.sessionModes.set()` when a resumed session restores a saved mode
- Fixed `ctx.sessionModes` being exposed to extension handlers serving an advisor; it is now `undefined` there, as documented for subagents
- Fixed cache warming refreshing too late, or after the entry expired, when a response reported a different cache retention tier than assumed at send ([#22273](https://github.com/can1357/oh-my-pi/issues/22273), [#22356](https://github.com/can1357/oh-my-pi/pull/22356) by [@koeria](https://github.com/koeria))
- Secret placeholders minted earlier in a session keep resolving in tool arguments after `secrets.enabled` is switched off and after `branch`, `fork` or a `/btw` branch, instead of reaching the shell raw, where `$$` expanded to its PID ([#22257](https://github.com/can1357/oh-my-pi/pull/22257) by [@harshaygadekar](https://github.com/harshaygadekar))
- The subagents dock nests subagents under the agent that spawned them, showing each child by its own name and keeping a dim placeholder row for a parent that has already finished ([#22181](https://github.com/can1357/oh-my-pi/pull/22181) by [@Serein-Zhang](https://github.com/Serein-Zhang))
- `omp --restore` and `/restart` no longer fail a workpool worker cut off in its second or later batch with `schema_violation: missing required fields` naming its first batch's items; the restored batch is checked against its own items ([#22352](https://github.com/can1357/oh-my-pi/pull/22352) by [@joswha](https://github.com/joswha))
- A woken subagent that yielded while its own background job still ran, then answered the job's outcome without yielding again, no longer publishes that outdated `yield` as its result: `agent://<id>` keeps its last accepted result ([#22353](https://github.com/can1357/oh-my-pi/pull/22353) by [@joswha](https://github.com/joswha))
- `/skill:` chips whose `SKILL.md` path contains Markdown-sensitive characters such as `@` keep their link and color instead of rendering the path fragment ([#22350](https://github.com/can1357/oh-my-pi/pull/22350) by [@nurseiit](https://github.com/nurseiit))
- A subagent that answers a message or a typed prompt after it has finished, without a new `yield` or final text, no longer shows as failed in the tray and fleet receipts (which offered Retry) while its answer reached the waker; such a turn fails only on an error, an abort, an unanswered tool result or a finalize throw ([#22348](https://github.com/can1357/oh-my-pi/pull/22348) by [@joswha](https://github.com/joswha))
- Fixed background `task` subagents staying marked as running when cancelled before execution or when result finalization fails ([#22205](https://github.com/can1357/oh-my-pi/pull/22205) by [@asuffield](https://github.com/asuffield)).
- Extensions importing `@oh-my-pi/pi-coding-agent/cli-commands` resolve it from a compiled binary: the subpath is now an explicit export, so the bundled registry carries a loader for it ([#22254](https://github.com/can1357/oh-my-pi/issues/22254), [#22279](https://github.com/can1357/oh-my-pi/pull/22279) by [@koeria](https://github.com/koeria))
- Codex and Kiro accounts added after model discovery now participate in load balancing and are eligible for `/ultrafast` when their plan supports it.
- `omp git` AI staging includes imports and callers required by selected changes and stages new files before applying hunks ([#22186](https://github.com/can1357/oh-my-pi/pull/22186) by [@MonsieurBarti](https://github.com/MonsieurBarti)).
- Dropping a video into an `ask` free-text field inserts its path instead of freezing the form.
- Long sessions no longer accumulate memory with each compaction. Older content remains available in the session tree, exports, and history.
- Bash and eval operations that change many files now cap the number and size of diff cards and summarize the remaining changes.
- Turns no longer remain stuck waiting for background work after the last result settles or while an independent `/tan` is running.
- Fixed Windows live dictation failing with `LoadLibrary failed` when the voice activity detector loaded before a cached Whisper model ([#22342](https://github.com/can1357/oh-my-pi/issues/22342)).
- `/tan` no longer creates an assignment todo it cannot complete when the `todo` tool is unavailable.
- The working row now shows advisor review instead of a finished tool and no longer sticks after a cancelled `/skill:` command or disappears after maintenance ([#20313](https://github.com/can1357/oh-my-pi/issues/20313), [#22277](https://github.com/can1357/oh-my-pi/pull/22277) by [@asuffield](https://github.com/asuffield)).
- EPUB, PowerPoint, and Excel conversion preserves numeric-looking text and identifies the archive member containing malformed XML.
- Terminal hyperlinks retain their labels without exposing hidden URLs in session titles or plain-text previews.
- SDK task, Vibe, and extension subagents now use the parent session’s custom storage so their transcripts survive restarts ([#22327](https://github.com/can1357/oh-my-pi/issues/22327)).
- Prewalk no longer loops on read-only tasks and makes the `todo` tool available for planning even when `todo.enabled` is off, until `/new` ([#22247](https://github.com/can1357/oh-my-pi/pull/22247) by [@flyzstu](https://github.com/flyzstu)).
- Streaming replies appear below preceding extension messages, hook messages, file mentions, and IRC cards in the correct order ([#22245](https://github.com/can1357/oh-my-pi/pull/22245) by [@YibaiMeng](https://github.com/YibaiMeng)).
- Detached child processes are no longer reported as leftovers while their background job is still running.
- CPU profiles and `.cpuprofile` summaries redact regular expression sources that could contain secrets.
- Eval preserves printed lines that mix structured values and text, renders repeated prints consistently, and displays more than 16 structured results per cell.
- Session mentions display conversation titles, and `@` completion finds running sessions across projects.
- Failed turns are saved and emit `message_end` even if session bookkeeping fails. ACP and logs distinguish agent failures from provider failures.
- Tern selects the first visible match rather than a hidden duplicate. Browser uploads support file inputs hidden behind styled controls, and `tab.scrollIntoView` reaches elements inside nested scroll containers.
- Browser screenshots handle pages that have not yet rendered a frame. In `tab.run`, `page.screenshot({ path })` saves files on WebKit and cmux and reports unsupported options by name ([#22317](https://github.com/can1357/oh-my-pi/pull/22317) by [@alphastorm](https://github.com/alphastorm)).
- Python programs launched by Bash no longer see OMP’s internal hook module, and relative interpreter paths such as `.venv/bin/python` use the intended virtual environment ([#22309](https://github.com/can1357/oh-my-pi/issues/22309), [#22316](https://github.com/can1357/oh-my-pi/pull/22316) by [@alphastorm](https://github.com/alphastorm)).
- `/login` shows the full, copyable sign-in URL for grouped providers when the dialog has room ([#22303](https://github.com/can1357/oh-my-pi/pull/22303) by [@koeria](https://github.com/koeria)).
- `git worktree add -b` no longer creates a Write card or `/commit` entry for every checked-out file ([#22291](https://github.com/can1357/oh-my-pi/issues/22291)).
- Pressing Enter again on an empty composer no longer cancels a queued message that is already being sent after an interrupt.
- The connection line appears when switching to an agent with a waiting or stalled request, counts SSE keep-alives as pings, and preserves the silence notice when a stream goes quiet after replying.
- Spotlight reports proxy and Cloudflare errors concisely, including the Cloudflare ray ID when available, instead of dumping HTML.
- Debug commands and reports now cover live subagents and advisors, including provider requests and streams, without hanging on unresponsive workers. The raw stream viewer and F5 restart follow the viewed agent.
- Collab guests no longer retain stale retry, compaction, or terminal progress indicators after the host goes idle or they leave the room. Guests with write access can review and approve submitted plans without returning to the terminal ([#22275](https://github.com/can1357/oh-my-pi/pull/22275) by [@asuffield](https://github.com/asuffield), [#22029](https://github.com/can1357/oh-my-pi/pull/22029) by [@alphastorm](https://github.com/alphastorm)).
- Subagent and speculative compaction indicators stop when work finishes. Compaction rows retain their label and elapsed time when you switch focus ([#22274](https://github.com/can1357/oh-my-pi/pull/22274) by [@asuffield](https://github.com/asuffield), [#22204](https://github.com/can1357/oh-my-pi/pull/22204) by [@asuffield](https://github.com/asuffield)).
- Terminal title and progress indicators clear on startup failure and shutdown and reflect main-session work even when a subagent is focused. Menus you open yourself no longer trigger waiting-for-input alerts ([#22276](https://github.com/can1357/oh-my-pi/pull/22276) by [@asuffield](https://github.com/asuffield)).
- Selective commits handle very large files without stack overflows and work in reftable repositories. Old drafts expire once their combined file text exceeds 32 million characters, while the newest draft stays available ([#22238](https://github.com/can1357/oh-my-pi/issues/22238)).
- Named Bash services use the requesting project’s `.env` rather than the project that started the shared daemon. The daemon now honors `OMP_DAEMON_IDLE_GRACE_MS` ([#22264](https://github.com/can1357/oh-my-pi/issues/22264)).
- Cursor native edits can write to internal URLs such as `local://` ([#22146](https://github.com/can1357/oh-my-pi/pull/22146) by [@eggpeat](https://github.com/eggpeat)).
- ACP `session/cancel` sends terminal `failed` updates for open tool calls so client cards stop spinning ([#22194](https://github.com/can1357/oh-my-pi/pull/22194) by [@asuffield](https://github.com/asuffield)).
- Progress indicators clear when MCP connections, model downloads, `/cleanse`, or login stop progressing. Cancelled tool cards and historical or evicted job replays no longer show live animations or timers ([#22202](https://github.com/can1357/oh-my-pi/pull/22202) by [@asuffield](https://github.com/asuffield), [#22201](https://github.com/can1357/oh-my-pi/pull/22201) by [@asuffield](https://github.com/asuffield), [#22206](https://github.com/can1357/oh-my-pi/pull/22206) by [@asuffield](https://github.com/asuffield)).
- Closing OMP no longer interrupts SSH commands another session is running over a shared connection ([#22256](https://github.com/can1357/oh-my-pi/pull/22256) by [@4evy](https://github.com/4evy)).
- Cancelling an automatic retry stops pending and in-flight attempts and clears the retry indicator. One Esc is enough, with confirmation when `input.confirmInterrupt` is enabled. Model fallback runs once quota retries are exhausted ([#22136](https://github.com/can1357/oh-my-pi/pull/22136) by [@dagurval](https://github.com/dagurval)).
- Tools in the same message wait for preceding `local://` writes, so `propose` reviews the plan just written instead of an older version ([#22180](https://github.com/can1357/oh-my-pi/issues/22180)).
- Resuming a session file from a named profile selects that profile and rejects a conflicting `--profile` ([#22120](https://github.com/can1357/oh-my-pi/issues/22120)).
- Custom `SYSTEM.md` content is separated from appended skills, rules, and secret placeholders by a blank line ([#22208](https://github.com/can1357/oh-my-pi/issues/22208)).
- `git://` reads and completions, plus unqualified `issue://`, `pr://`, and `mr://` reads, use the session’s active child checkout ([#22318](https://github.com/can1357/oh-my-pi/pull/22318) by [@alphastorm](https://github.com/alphastorm)).
- Tool approval prompts pause the Bash timeout while you decide and close when the run ends. You can navigate and confirm approval choices while composing a draft; confirming Deny still sends the draft as steering input ([#22214](https://github.com/can1357/oh-my-pi/issues/22214), [#22074](https://github.com/can1357/oh-my-pi/issues/22074), [#22171](https://github.com/can1357/oh-my-pi/pull/22171) by [@koeria](https://github.com/koeria)).
- `/settings` and `/model` update immediately even when the main config file is also listed in `PI_CONFIG_FILES` or `--config` ([#22221](https://github.com/can1357/oh-my-pi/issues/22221)).
- `read` correctly reports login and bot-check pages instead of treating successful HTTP responses as failed fetches ([#22236](https://github.com/can1357/oh-my-pi/issues/22236)).
- `glob` preserves the search path when the separate `pattern` is empty or whitespace-only ([#22232](https://github.com/can1357/oh-my-pi/pull/22232) by [@eggpeat](https://github.com/eggpeat)).
- ACP clients restore saved plain-text user, developer, and custom messages when loading sessions ([#22225](https://github.com/can1357/oh-my-pi/pull/22225) by [@sjawhar](https://github.com/sjawhar)).
- `/loop` waits until the composer is empty rather than replacing an unsent draft ([#22216](https://github.com/can1357/oh-my-pi/pull/22216) by [@Quentin-M](https://github.com/Quentin-M)).
- The status line’s `cache` marker turns cold when the prompt cache expires, even without a `time` segment ([#22211](https://github.com/can1357/oh-my-pi/issues/22211)).
- If an active session transcript is deleted externally, the next save recreates the full transcript ([#22160](https://github.com/can1357/oh-my-pi/pull/22160) by [@itsvedantkumar](https://github.com/itsvedantkumar)).
- Starting or resuming a session no longer hangs on an unresponsive network mount; repository lookup times out after five seconds ([#22147](https://github.com/can1357/oh-my-pi/pull/22147) by [@yigithanyigit](https://github.com/yigithanyigit)).
- Redis session storage lists only its own sessions when its key prefix contains wildcard characters or backslashes ([#22263](https://github.com/can1357/oh-my-pi/pull/22263) by [@sjawhar](https://github.com/sjawhar)).
- `omp size-bench` gives models that reason despite disabled reasoning enough room to answer and marks truncated non-answers as unscored.
- Anthropic remote compaction preserves retained tool results in summaries when an extension adds messages through a `context` hook ([#22308](https://github.com/can1357/oh-my-pi/issues/22308)).
- `edit.autoRepair` no longer overwrites concurrent saves. Auto-repair and magic edits also omit prompt and reply contents from `model_usage.completion` entries ([#22270](https://github.com/can1357/oh-my-pi/pull/22270) by [@asuffield](https://github.com/asuffield)).

## [19.4.9] - 2026-12-08

### Breaking Changes

- Removed the `encourageEdits` setting. The agent is now always instructed to use `edit` for individual file edits rather than Python scripts run through `bash`; `sed` and `perl` remain allowed.

### Added

- Paste images into ask form text fields, Other answers and option notes. Tern and the TUI show them as colored image chips you can move across or delete in one keystroke.
- `python` commands in the bash tool start in a few milliseconds: the shell hands each one to an interpreter it started in advance, with common standard modules already imported, and every command still runs in a process of its own; `PI_DISABLE_WARM_PYTHON=1` opts a command out.
- The Work Tape breaks a `bash` call or job down into the programs its run started, with each one's command, timing and exit, and names a call that ran several programs by them (`Bash rg · sed · python3`) instead of its raw script.
- Extensions can run their own work as background jobs with `ctx.startAsyncJob()`: the agent can `wait` on them, see them in the job list, cancel them, and receives their results like native background jobs ([#20785](https://github.com/can1357/oh-my-pi/pull/20785) by [@Xytronix](https://github.com/Xytronix)).
- Extensions can show agents they run elsewhere as subagents with `ctx.startAgent()`: they appear in the roster, Agent Hub and subagent HUD, `wait` and `cancel` work on them, peer messages and operator chat (Agent Hub, tray, collab, RPC `steer_subagent`) reach the extension, RPC `cancel_subagent` kills them, an optional `onFollowUp` runs further turns when they are messaged after finishing (until the extension calls `close()`), and their transcripts are readable through `agent://`, `history://` and RPC ([#20818](https://github.com/can1357/oh-my-pi/pull/20818) by [@Xytronix](https://github.com/Xytronix)).
- Auto-charts show daily counts spanning several weeks as a calendar heatmap, highlighting the busiest day and distinguishing missing days from zeroes.
- Mixed-unit comparison tables now draw as scorecards, with the original figures, separately scaled bars, and the best result marked for each measure with a known direction.
- Markdown tables that split a total across many categories can now draw a treemap, with tile area showing each category's share.
- Auto-charts show tradeoffs such as latency versus throughput with labeled points, logarithmic axes where useful, and notes for missing measurements.
- Transition tables now draw Sankey charts showing where counts or amounts flow between states.
- Added `task.agentMcp` to choose an agent's MCP servers from settings without unpacking it (e.g. `scout: none` keeps MCP tools away from the bundled scout) ([#8599](https://github.com/can1357/oh-my-pi/issues/8599)).
- Agent definitions accept `mcp:` to choose which MCP servers a subagent sees (`none`, or a list of server names); tools, instructions and resources of other servers are hidden from it and from the agents it spawns ([#8599](https://github.com/can1357/oh-my-pi/issues/8599)).
- Added `relocateForeignReasoning` (Model → Thinking, off by default) to keep code blocks and technical notes from other models' reasoning in their tool results after switching to Claude, instead of dropping that reasoning.
- `omp auth-gateway serve` accepts role selectors such as `@smol` as the request `model`, resolving to the first served model of the role's `modelRoles` value, then its `retry.fallbackChains` entry, else its built-in priority list.
- Added `task.pendingJobs` to choose what happens when a subagent finishes with background jobs still running: `handoff` (default) returns its result at once and passes its running bash jobs to the parent, naming them in the result; `block` keeps reminding the subagent to wait for or cancel its jobs before it may end a turn.
- A reply that shows no progress for twenty seconds now shows, next to a spinner, what its request is doing: waiting for a response, a provider retry counting down (`529 · retry 3/10 in 18s`), waiting for the first event, or how long no data has arrived. Expand it for the request id, timeline, event rate and retries, and (in Tern) to open the raw stream, copy diagnostics, or abort and retry.
- `/debug <tool>` runs a debug tool directly (`/debug raw-sse`, `/debug logs`, …), and the new `/debug request` follows the latest provider request live: its phase, timing, retries and response headers.
- Replies whose request was retried by the provider, went silent for a minute or more, or took a minute to its first token keep a note saying so; the turn's usage line hover shows the request's first-token time, duration and request id.
- The "Secret detected" prompt on paste now offers "Not a secret", which pastes the value as ordinary text; Esc still protects it for the session, and saving under a name is its own choice.
- `/secrets rm #<n>` removes a session-only secret, so its value is no longer hidden from the model.
- Paste images into `ask` form text fields, Other answers, and option notes. Tern and the TUI display them as chips you can navigate past or delete with one keystroke.
- Python commands in the `bash` tool now start in a few milliseconds while still running in separate processes. Set `PI_DISABLE_WARM_PYTHON=1` to opt out for a command.
- The Work Tape shows the command, timing, and exit status of each program started by a `bash` call or job. Calls that run multiple programs are labeled with their program names.
- Automatic table charts now include calendar heatmaps for daily counts, scorecards for mixed-unit comparisons, treemaps for shares of a total, scatter plots for tradeoffs, and Sankey diagrams for flows between states.
- Choose which MCP servers a subagent and its descendants can access with `mcp:` in the agent definition or `task.agentMcp` in settings. Specify a list of server names or `none`; excluded servers' tools, instructions, and resources are hidden ([#8599](https://github.com/can1357/oh-my-pi/issues/8599)).
- Enable `relocateForeignReasoning` under Model → Thinking to preserve code blocks and technical notes from another model's reasoning in tool results when switching to Claude. It is off by default.
- `omp auth-gateway serve` accepts role selectors such as `@smol` in the request's `model` field. It picks the first served model from the role's `modelRoles` setting, then its `retry.fallbackChains` entry, then its built-in priority list.
- Requests that show no progress for 20 seconds now display their status, including provider retry countdowns. Expand the status for diagnostics or use `/debug request` to follow the latest request live. Tern also lets you inspect the raw stream, copy diagnostics, or abort and retry. Replies retain a note about retries or delays of a minute or more, and the usage line shows request timing and ID on hover. Use `/debug <tool>` to open a debug tool directly.
- Choose “Not a secret” to paste a flagged value as plain text, or press Esc to keep it protected for the session. Use `/secrets rm #<n>` to remove session-only protection and make the value visible to the model.

### Changed

- The `read` tool translates foreign range and `raw` arguments (`offset`/`limit`, `start_line`/`end_line`, `from`/`to`, `view_range`, `line_range`, `range`, `lines`, `raw`) into inline `path` selectors instead of silently ignoring them, rejecting only malformed or conflicting inputs.
- Subagents now return results immediately and hand off any running background `bash` jobs to the parent, listing those jobs in the result. Set `task.pendingJobs` to `block` to make subagents wait for or cancel their jobs before finishing; `handoff` is the default.
- Esc Esc, `/branch` (`/rewind`), `/tree`, and turn Edit and Retry now rewind within the current session, preserving the old path as a branch. They stop running work, offer a branch summary, reopen past `ask` forms, and provide Undo. Selecting a notice or tool call in `/tree` preserves the notice or recorded results.
- The `pragmatic` personality preset now leads with answers and recommendations, keeps post-action reports brief, and avoids emotional language ([#21780](https://github.com/can1357/oh-my-pi/pull/21780) by [@asuffield](https://github.com/asuffield)).
- When the subagent you're viewing finishes, is parked, or is stopped, the view returns to its parent or to the main session if the parent is no longer active.
- Print mode (`-p`, `--mode json`) omits TUI color and LaTeX guidance and the personality section from the system prompt ([#21969](https://github.com/can1357/oh-my-pi/pull/21969) by [@abilliontokens](https://github.com/abilliontokens)).
- Pressing F5 (Alt+R) during an active request now aborts it and triggers an automatic retry.
- Automatically named background jobs with single-word names now get a numeric suffix, such as `test-1`, so replies can mention them without turning ordinary words into job chips. Names such as `bun-test` are unchanged.
- `ask` forms now appear in the transcript as the model writes them, including questions, options, and SVG images in Tern and image-capable terminals.

### Fixed

- Browser number fields accept valid values with surrounding whitespace or a leading plus.
- Images now work with Refuseless models by being sent inline rather than as remote links.
- Pasting common code identifiers no longer triggers false secret warnings.
- SVG images in `ask` forms now render gradients, clip paths, and filters correctly.
- `/shake thinking` preserves reasoning held in the live Antigravity CLI conversation and no longer reports it as freed context ([#22164](https://github.com/can1357/oh-my-pi/issues/22164)).
- Rewinding or forking to a notice, such as a job or agent completion, no longer fails with an invalid entry ID.
- Agent and job mentions now open the correct view and stop appearing as clickable chips when their targets are gone.
- Interrupting a running `bash` command or `eval` cell moves it to the background instead of canceling it, even when interrupted early.
- `history://` queries omit agent reasoning unless a compatible model explicitly requests it, avoiding Claude refusals when reading a sibling agent's assignment.
- `wait` and `proc://` report when a subagent is retrying without passing temporary provider errors to the parent. Final failures still include the error.
- Switching agents in Tern now opens the selected chat at its latest message.
- Ranged reads without line numbers now return only the selected lines, so copying text for an edit no longer includes lines outside the range ([#21987](https://github.com/can1357/oh-my-pi/pull/21987) by [@abilliontokens](https://github.com/abilliontokens)).
- Codex and OpenAI remote compaction now reuse the previous turn's prompt cache, including on GPT-6 after a mid-session thinking-level change.
- When XDG caching is enabled, file-tracking hooks and JavaScript eval package environments now use `$XDG_CACHE_HOME/omp/cache` instead of the agent configuration directory ([#22145](https://github.com/can1357/oh-my-pi/pull/22145) by [@Parsifa1](https://github.com/Parsifa1)).
- The browser relay now explains when another omp session holds the tab through an outdated omp extension, rather than blaming unrelated extensions.
- Completed background `bash` and `eval` jobs now retain their final output and show file changes as edit and write cards, including after resuming and in the Agent Hub, copy, and rewind views.
- Web reads now accept compressed responses on the first request, avoiding a redundant fetch.
- With secrets configured, mid-turn replies written to `out://` once again stream as response text rather than appearing as write cards.
- `omp read proc://` now reconnects when an older daemon disconnects immediately after its welcome message ([#22111](https://github.com/can1357/oh-my-pi/issues/22111)).
- `omp gc --archive` no longer archives sessions in use by a running process, including sessions with active nested artifacts ([#22121](https://github.com/can1357/oh-my-pi/issues/22121)).
- ACP sessions now use the configured `plan` role model and thinking effort in plan mode, then restore the previous selection on exit ([#22112](https://github.com/can1357/oh-my-pi/issues/22112)).
- Exiting omp now reliably restores the terminal to its normal state ([#21761](https://github.com/can1357/oh-my-pi/pull/21761) by [@asuffield](https://github.com/asuffield)).
- Automatic charts keep legends, labels, and axis ticks readable in tight layouts, with less clipping and more distinguishable labels.
- The `/tree` keyboard help wraps on narrow terminals so filter shortcuts stay visible ([#22128](https://github.com/can1357/oh-my-pi/issues/22128)).
- Automatic charts now distinguish measurements from identifiers and settings, correctly plot annotated timings and upper bounds, and keep prices in different currencies off the same axis.
- Print, RPC, ACP, and SDK sessions no longer make unnecessary model requests for background-job widgets or captions unless `async.widgets: true` is set. Print and SDK sessions also avoid generating unused titles after todo replanning ([#22063](https://github.com/can1357/oh-my-pi/pull/22063) by [@abilliontokens](https://github.com/abilliontokens)).
- Python eval cells now support `asyncio.run(...)` without a running-event-loop error ([#21967](https://github.com/can1357/oh-my-pi/pull/21967) by [@abilliontokens](https://github.com/abilliontokens)).
- The `workflowz` notice no longer recommends the `todo` tool when it isn't available ([#21969](https://github.com/can1357/oh-my-pi/pull/21969) by [@abilliontokens](https://github.com/abilliontokens)).
- Fixed a composer crash when a pasted-text chip preview contains Indic conjuncts ([#22037](https://github.com/can1357/oh-my-pi/issues/22037)).
- Tool approval prompts now show the relevant pattern, query, path, or arguments so you can see what you're approving ([#22044](https://github.com/can1357/oh-my-pi/issues/22044)).
- Typing in an open `/settings` menu such as Dark Theme or Light Theme filters its choices again, as its "Type to search" hint says ([#22209](https://github.com/can1357/oh-my-pi/issues/22209)).
- Images sent to Refuseless models are now sent inline instead of as remote image links, which Refuseless rejects with a 400 error.
- `/shake thinking` keeps reasoning already held in the live Antigravity CLI conversation and no longer counts it as freed context ([#22164](https://github.com/can1357/oh-my-pi/issues/22164)).
- Rewinding (Esc Esc) or forking to a notice row, such as a background job or agent completion, no longer fails with "Invalid entry ID for forking".
- A word in a reply that matches a background job's name (`test`, `build`) is no longer drawn as that job's chip; only job names with a digit or `-` are.
- Agent and job mentions in replies no longer stay chips once nothing would open them (the job was cleared, or the agent left the tray and its session ended); clicking an agent mention no longer opens the jobs sheet, and a job mention opens the jobs sheet that lists the job (the main session's, while viewing a subagent whose jobs do not include it).
- Interrupting a running `bash` command or `eval` cell backgrounds it again instead of cancelling it, including when the interrupt reaches the call before it starts waiting for the job.
- `history://` queries no longer copy agent thinking into tool results unless explicitly requested by a compatible model, avoiding Claude refusals when reading a sibling's assignment.
- `wait` and `proc://` report when a subagent is retrying without feeding its temporary provider error to the parent; terminal failures still report what went wrong.
- Switching the viewed agent in Tern (the MAIN bar, a tray card, the viewing header) now always opens that chat at its end, instead of at whatever scroll position the previous chat was left at.
- Ranged reads without line numbers (such as `replace` mode) no longer show the out-of-range opening and closing lines of a block, which looked like part of the selection and broke copied `old_string` text ([#21987](https://github.com/can1357/oh-my-pi/pull/21987) by [@abilliontokens](https://github.com/abilliontokens))
- Codex and OpenAI remote compaction now reuse the prompt cache from the preceding turn instead of re-reading the whole conversation uncached: compaction sends the same Text Verbosity setting and the same Responses Lite or full request format as normal turns.
- Codex and OpenAI remote compaction on GPT-6 models now stays cached after you change the thinking level mid-session.
- File-tracking hook scripts and JavaScript eval package environments now live under `$XDG_CACHE_HOME/omp/cache` when XDG caching is enabled, instead of the agent configuration directory ([#22145](https://github.com/can1357/oh-my-pi/pull/22145) by [@Parsifa1](https://github.com/Parsifa1)).
- The browser relay's "Another debugger is already attached" error now names the actual cause, another omp session holding the tab through an outdated omp extension, instead of blaming other extensions.
- Files changed by a backgrounded `bash` command or `eval` cell (`async`, or moved to the background) now show as edit and write cards once its job finishes, and stay visible after a rebuild, after resuming, in the Agent Hub viewer, and in the copy and rewind pickers.
- Cards of backgrounded calls now keep their job's final output after resuming a session, in the Agent Hub viewer, and in the copy and rewind pickers, instead of reverting to the "backgrounded" notice.
- Web reads now accept compressed responses on the first request instead of fetching binary-looking pages twice.
- With secrets configured, replies the agent writes to `out://` mid-turn stream in as response text again instead of a `write` card, and no longer label the working row.
- Fixed `omp read proc://` exiting without reconnecting when an older daemon disconnects immediately after its welcome ([#22111](https://github.com/can1357/oh-my-pi/issues/22111)).
- `omp gc --archive` no longer moves a session while a running process owns it or any session nested in its artifacts ([#22121](https://github.com/can1357/oh-my-pi/issues/22121)).
- ACP sessions now use the configured `plan` role model and thinking effort in plan mode, then restore their previous selection on exit ([#22112](https://github.com/can1357/oh-my-pi/issues/22112)).
- Fixed terminal state (raw mode, input listeners, and playback cleanup) occasionally remaining active after exiting ([#21761](https://github.com/can1357/oh-my-pi/pull/21761) by [@asuffield](https://github.com/asuffield))
- Untitled table charts wrap a wide legend under their note instead of cutting the first entries off the left edge, and long legend names that would clip alike keep the end that tells them apart.
- Auto-charts keep enough room for readable axis ticks, fit paired values inside the chart, and show distinguishable path names in treemap tiles.
- Auto-charts let row names use empty plot space, so fewer names are cut off while bars, figures, and axis ticks stay readable.
- The `/tree` key help now wraps across rows instead of cutting off the filter keys on narrower terminals ([#22128](https://github.com/can1357/oh-my-pi/issues/22128)).
- Auto-charts reserve Sankey diagrams for flows between recurring states, use scatter plots for genuine tradeoffs, and skip single-series charts with fewer than three values.
- Auto-charts no longer plot identifiers, settings, or the first figure of a bundled specification as measurements. Timing values with speedup annotations and bars with upper bounds now plot correctly, and prices in different currencies no longer share an axis.
- Auto-charts keep row numbers, model versions, HTTP status codes, and benchmark settings off measurement axes.
- Fixed print, RPC, ACP and SDK sessions without a UI sending background-job widget and caption model requests on `wait` or `proc://` reads (an explicit `async.widgets: true` still asks for them), and print and SDK sessions naming an untitled session after a todo replan although nothing displays the title ([#22063](https://github.com/can1357/oh-my-pi/pull/22063) by [@abilliontokens](https://github.com/abilliontokens))
- Fixed `asyncio.run(...)` failing inside Python eval cells with "cannot be called from a running event loop" ([#21967](https://github.com/can1357/oh-my-pi/pull/21967) by [@abilliontokens](https://github.com/abilliontokens))
- The `workflowz` notice no longer tells the model to capture work in `todo` when the session has no `todo` tool ([#21969](https://github.com/can1357/oh-my-pi/pull/21969) by [@abilliontokens](https://github.com/abilliontokens))

## [19.4.8] - 2026-12-07

### Added

- Added `input.continueShortcuts` to control which of `.` and `c` continue the session. Set it to `[]` to send both as normal messages. RPC `get_state` reports the active shortcuts in `continueShortcuts` ([#22034](https://github.com/can1357/oh-my-pi/issues/22034)).
- Added `omp browser-relay chill` to restart Chrome, restore its tabs, and hide the debugging banner while omp controls tabs.
- Home and End now jump to the first and last sessions in `/resume`.

### Fixed

- On Windows, `omp browser-relay install` now registers the extension in Chrome instead of falling back to manual setup.
- On Linux, `omp browser-relay` now finds Chrome, Chromium, and Brave started through their launcher scripts, such as `/usr/bin/google-chrome`.
- Apple Universal Clipboard now pastes plain text into the composer instead of a staged RTFD file path ([#21382](https://github.com/can1357/oh-my-pi/pull/21382) by [@SenCha930511](https://github.com/SenCha930511)).
- Sessions without an agent ID no longer see other agents’ evicted background-job records ([#21268](https://github.com/can1357/oh-my-pi/pull/21268) by [@eggpeat](https://github.com/eggpeat)).
- Bash `pgrep -f`, `pkill -f`, and `pidwait -f` now match processes without a command line by name, consistent with system tools. The guard against broad `pkill -f .` commands also works when those processes are present ([#21318](https://github.com/can1357/oh-my-pi/pull/21318) by [@sjawhar](https://github.com/sjawhar), [#21335](https://github.com/can1357/oh-my-pi/pull/21335) by [@sjawhar](https://github.com/sjawhar)).
- `browser.open` now handles slow Chromium startup and reports when Chrome exits before its DevTools endpoint is ready ([#21292](https://github.com/can1357/oh-my-pi/issues/21292)).
- Extensions that preserve the base system prompt in `before_agent_start` no longer trigger a spurious tool inventory notice on the first request ([#21168](https://github.com/can1357/oh-my-pi/issues/21168)).
- In ACP, messaging a background `task` agent after its first run ends now reports the new run’s progress and result on the original task call ([#21169](https://github.com/can1357/oh-my-pi/issues/21169)).
- In ACP plan mode, `propose` waits for approval without timing out after 60 seconds or opening duplicate approval dialogs ([#21296](https://github.com/can1357/oh-my-pi/issues/21296)).
- `edit` no longer stalls when writing files over 4 MB. It skips syntax checks and syntax-aware diff context for those files ([#21323](https://github.com/can1357/oh-my-pi/issues/21323)).
- The Tern composer bar stays visually stable during session loading and applies clicks on model, context, and thinking-effort controls once the session is ready.
- Word completion continues to offer n-gram suggestions while the SmolLM worker is unavailable ([#22091](https://github.com/can1357/oh-my-pi/issues/22091)).
- Fixed Bash `rm` failing with permission errors on read-only files on Windows, including in AppContainers ([#22084](https://github.com/can1357/oh-my-pi/issues/22084)).
- Fixed typing freezes while Mnemopi processes large memory stores ([#22061](https://github.com/can1357/oh-my-pi/issues/22061)).
- `tab.id(n)` and `tab.ref(id)` now return elements with methods such as `.click()` inside `tab.run` ([#22073](https://github.com/can1357/oh-my-pi/issues/22073)).
- Fixed the status line’s usage display staying blank after switching models or accounts during a usage refresh ([#22039](https://github.com/can1357/oh-my-pi/pull/22039) by [@jorgoose](https://github.com/jorgoose)).
- Errors from asynchronous extension shortcuts are now reported as extension errors instead of crashing omp ([#22052](https://github.com/can1357/oh-my-pi/pull/22052) by [@jorgoose](https://github.com/jorgoose)).
- JSON mode, RPC, and ACP now escape Unicode line separators in tool output so line-based readers don’t split a single record ([#22062](https://github.com/can1357/oh-my-pi/pull/22062) by [@abilliontokens](https://github.com/abilliontokens)).
- Quitting immediately after an idle goal-mode prompt no longer sends an unseen continuation turn into the closing session ([#22040](https://github.com/can1357/oh-my-pi/pull/22040) by [@jorgoose](https://github.com/jorgoose)).
- Fixed a composer crash when a pasted-text preview contains Indic conjuncts ([#22037](https://github.com/can1357/oh-my-pi/issues/22037)).
- Bash traces now show the latest value for repeated assignments, and background job cards no longer flicker between the command and its live trace ([#22057](https://github.com/can1357/oh-my-pi/pull/22057) by [@JustasMasiulis](https://github.com/JustasMasiulis), [#22055](https://github.com/can1357/oh-my-pi/pull/22055) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Tern now shows startup “What’s New” notes as a card with collapsible categories.
- Fixed quitting immediately after cancelling an eval `sh()` or `/loop` condition leaving behind a process that ignores SIGTERM ([#22048](https://github.com/can1357/oh-my-pi/pull/22048) by [@jorgoose](https://github.com/jorgoose)).
- Esc and cell timeouts no longer interrupt a concurrent Python `agent()` call while it merges isolated changes ([#22051](https://github.com/can1357/oh-my-pi/pull/22051) by [@jorgoose](https://github.com/jorgoose)).
- Pressing Esc while a `user_bash` hook is running now cancels the pending `!` command before it starts ([#22049](https://github.com/can1357/oh-my-pi/pull/22049) by [@jorgoose](https://github.com/jorgoose)).
- The leftover-process reminder no longer flags processes started by still-running background Bash jobs ([#21942](https://github.com/can1357/oh-my-pi/pull/21942) by [@itskaism](https://github.com/itskaism)).
- An invalid `models.yml` entry is now reported and skipped without discarding valid settings such as provider URLs, keys, and headers ([#21837](https://github.com/can1357/oh-my-pi/pull/21837) by [@sjawhar](https://github.com/sjawhar)).
- Multiple `conflict://` writes to the same file in one message now preserve all resolutions, and writes that resolve nothing report an error ([#22018](https://github.com/can1357/oh-my-pi/pull/22018) by [@STRML](https://github.com/STRML)).
- When GitLab OAuth expires or returns `invalid_grant`, `mr://` and the `gitlab` tool now show the host-specific `glab auth login --hostname <host>` command ([#21798](https://github.com/can1357/oh-my-pi/pull/21798) by [@asuffield](https://github.com/asuffield)).
- A slow response to a `wait` card’s job listing no longer crashes the subagent worker and fails its running agents ([#21680](https://github.com/can1357/oh-my-pi/issues/21680), [#21833](https://github.com/can1357/oh-my-pi/pull/21833) by [@itskaism](https://github.com/itskaism)).
- Deleting a SQL- or Redis-backed session now removes its local history and stats once the transcript is gone, even if a later cleanup step fails. The error is still reported ([#21804](https://github.com/can1357/oh-my-pi/pull/21804) by [@sjawhar](https://github.com/sjawhar)).
- In `ask` forms with one radio button or checkbox per table row, options now use their own labels and row text instead of repeating the column header ([#21849](https://github.com/can1357/oh-my-pi/pull/21849) by [@tuschla](https://github.com/tuschla)).
- Reloading a session or failing to switch sessions no longer lets another omp process take over the active session ([#21811](https://github.com/can1357/oh-my-pi/pull/21811) by [@sjawhar](https://github.com/sjawhar)).
- Changing tool-gating settings no longer invalidates the prompt cache when the active tools stay the same ([#21793](https://github.com/can1357/oh-my-pi/pull/21793) by [@pedropaulovc](https://github.com/pedropaulovc)).
- Terminal prompt navigation (OSC 133) now preserves earlier prompts across display resets. VS Code behavior is unchanged ([#21752](https://github.com/can1357/oh-my-pi/pull/21752) by [@rafi](https://github.com/rafi)).
- Fixed model requests failing when another agent runs browser code in the same process ([#21736](https://github.com/can1357/oh-my-pi/pull/21736) by [@joswha](https://github.com/joswha)).
- A subagent’s final `yield` no longer cancels writes or other tool calls made earlier in the same message ([#21685](https://github.com/can1357/oh-my-pi/pull/21685) by [@Epiphany-Leave](https://github.com/Epiphany-Leave)).
- Hashline edits based on stale reads now report that the file changed rather than incorrectly claiming the tag came from another session ([#21848](https://github.com/can1357/oh-my-pi/pull/21848) by [@tuschla](https://github.com/tuschla)).
- RPC prompts now receive their own `prompt_result` when aborted or removed from the queue, rather than receiving a later run’s result or none at all. Prompts rejected by the cost cap report `error` with code `cost_cap` ([#21801](https://github.com/can1357/oh-my-pi/pull/21801) by [@sjawhar](https://github.com/sjawhar), [#21681](https://github.com/can1357/oh-my-pi/pull/21681) by [@sjawhar](https://github.com/sjawhar)).
- RPC `waitForSettled()` now waits for session changes to finish and resolves when the session becomes idle even if no prompt ran. RPC clients receive `session_settled` after an unsettled state becomes settled ([#21770](https://github.com/can1357/oh-my-pi/pull/21770) by [@sjawhar](https://github.com/sjawhar)).
- Restored subagents now enforce `task.maxEffort` and `task.maxEffortByModel` on effort changes and fallback retries, and refuse to resume on models with no supported effort at or below the limit ([#21688](https://github.com/can1357/oh-my-pi/pull/21688) by [@sjawhar](https://github.com/sjawhar)).
- In RPC mode, a refused session change no longer prevents a goal continuation that makes no progress from stopping the goal loop ([#21760](https://github.com/can1357/oh-my-pi/pull/21760) by [@sjawhar](https://github.com/sjawhar)).
- Saved sessions now preserve large OpenAI remote-compaction state, preventing `invalid_encrypted_content` errors after reload ([#21619](https://github.com/can1357/oh-my-pi/pull/21619) by [@sjawhar](https://github.com/sjawhar)).
- When Bifrost routes a native judgment to a different model and returns no cost, pricing uses the serving model’s catalog rates. The result is no longer cached under the configured judge ([#21542](https://github.com/can1357/oh-my-pi/pull/21542) by [@Xytronix](https://github.com/Xytronix)).
- Subagent task cards now preserve actual command output that resembles runner notices ([#21405](https://github.com/can1357/oh-my-pi/pull/21405) by [@jchanghong023](https://github.com/jchanghong023)).
- Collaboration guests no longer lose entries in the Agent Hub transcript viewer when a subagent transcript is pruned ([#21460](https://github.com/can1357/oh-my-pi/pull/21460) by [@sjawhar](https://github.com/sjawhar)).
- SDK sessions with a custom `agentDir` now save, read, and delete idle recaps in that directory’s journal. This also applies to archive `recaps()` and recap display on resume ([#20743](https://github.com/can1357/oh-my-pi/pull/20743) by [@sjawhar](https://github.com/sjawhar)).
- Codex quota errors and other provider failures during a background compaction handoff now trigger automatic retries and model fallback ([#22023](https://github.com/can1357/oh-my-pi/issues/22023)).

## [19.4.7] - 2026-12-06

### Added

- Added `completionPercent` to running task jobs in `ctx.getAsyncJobSnapshot()`, so extensions can show a subagent's latest completion estimate ([#15338](https://github.com/can1357/oh-my-pi/pull/15338) by [@ff-zeno](https://github.com/ff-zeno))
- Added `functions.<name>(…)` as an alias of `tool.<name>(…)` in Python and JavaScript eval cells, the spelling OpenAI models write unprompted ([#21212](https://github.com/can1357/oh-my-pi/pull/21212) by [@aktanazat](https://github.com/aktanazat))
- Added `renderGuidedGoalInterview()` (`goals/guided-interview`) so RPC and SDK hosts can start the `/guided-goal` interview without the TUI ([#16073](https://github.com/can1357/oh-my-pi/pull/16073) by [@oyty](https://github.com/oyty))
- Added `/cd` as an alias of `/move`, so relocating the session reads like the shell command it mirrors ([#18591](https://github.com/can1357/oh-my-pi/pull/18591) by [@iacore](https://github.com/iacore)).
- Extensions can await `ctx.getContextBreakdown()` to read the session's per-category context usage, including free space, the auto-compaction buffer, and the snapcompact wire savings ([#14208](https://github.com/can1357/oh-my-pi/pull/14208) by [@listellm](https://github.com/listellm)).
- Added a repeatable `--skill <path>` flag (SDK `skillPaths`) that loads a skill file or directory outside the discovery roots, also under `--no-skills`; it replaces a discovered skill of the same name ([#8766](https://github.com/can1357/oh-my-pi/issues/8766), [#21563](https://github.com/can1357/oh-my-pi/pull/21563) by [@JamieJ5926](https://github.com/JamieJ5926))
- Added a `skills` allowlist to agent definitions: subagents receive only the parent skills whose names match its entries (exact names or globs); `skills: []` passes none ([#21665](https://github.com/can1357/oh-my-pi/pull/21665) by [@alphastorm](https://github.com/alphastorm))

### Changed

- Exa web search with an API key now defaults to Exa's low-latency `lite` search with query-relevant highlights as snippets, instead of billed per-result summaries; set `exa.searchMode: full` for the previous summaries and synthesized answer ([#21444](https://github.com/can1357/oh-my-pi/pull/21444) by [@Xytronix](https://github.com/Xytronix))
- Running subagent rows in `wait` and `read proc://` now show an automatic retry in progress, such as `retrying 7/10 in 45s: <provider error>`, so a subagent that is only re-sending a failed request no longer reads as working ([#19015](https://github.com/can1357/oh-my-pi/pull/19015) by [@wolfiesch](https://github.com/wolfiesch))

### Fixed

- Fixed ACP clients (such as Zed) listing an empty history entry for every new session that was never prompted; such sessions are now hidden from `session/list` and deleted on `session/close` ([#22033](https://github.com/can1357/oh-my-pi/pull/22033))
- Fixed closing the `/btw`, `/omfg`, cleanse or command-report panel leaving a blank gap above the composer until the screen was redrawn
- Eval `commit` accepts `allowEmpty: true` (`allow_empty=True` in Python) to create a new commit with HEAD's tree when nothing is selected; other staged work stays staged ([#21558](https://github.com/can1357/oh-my-pi/pull/21558) by [@JamieJ5926](https://github.com/JamieJ5926), fixes [#21463](https://github.com/can1357/oh-my-pi/issues/21463)).
- Fixed `git worktree add` against a bare repository failing with `not a repository` when run through the bash tool: `omp worktree add` now finds a bare repository the way git does (also when it sits inside a checkout) and gives its worktrees a plain checkout ([#21995](https://github.com/can1357/oh-my-pi/pull/21995) by [@Xytronix](https://github.com/Xytronix))
- Python language servers such as pyright now see the project's installed packages: when the project has a `.venv` or `venv`, omp starts its language servers with that environment activated, instead of leaving pyright to report installed imports as unresolved unless the venv was activated before launching omp ([#21077](https://github.com/can1357/oh-my-pi/pull/21077) by [@XL-Lewis](https://github.com/XL-Lewis))
- Resume refreshes typo matches when the full session listing arrives ([#21700](https://github.com/can1357/oh-my-pi/pull/21700) by [@jchanghong023](https://github.com/jchanghong023))
- Images you paste into a prompt now show under your sent message in terminals that draw images (Kitty, iTerm2, SIXEL), not only in Tern; `terminal.showImages` hides them ([#9931](https://github.com/can1357/oh-my-pi/issues/9931), [#19185](https://github.com/can1357/oh-my-pi/pull/19185) by [@Skare69](https://github.com/Skare69))
- Fixed typing while `/loop` is active replacing the recurring loop prompt: typed input is now a one-off steer, `/loop <prompt>` replaces the prompt, and after Esc pauses the loop the next typed prompt resumes it ([#7348](https://github.com/can1357/oh-my-pi/issues/7348), [#21570](https://github.com/can1357/oh-my-pi/pull/21570) by [@JamieJ5926](https://github.com/JamieJ5926))
- Fixed `/export` splitting a quoted output path that contains spaces (`/export "my report.html"`) into two arguments ([#10785](https://github.com/can1357/oh-my-pi/pull/10785) by [@oleg494](https://github.com/oleg494))
- Fixed legacy memory banks being omitted from recall when their WAL sidecar files are missing ([#16694](https://github.com/can1357/oh-my-pi/issues/16694), [#21986](https://github.com/can1357/oh-my-pi/pull/21986) by [@holny](https://github.com/holny))
- Fixed functions exported with `export -f` not reaching bash 4.2 child shells (CentOS/RHEL 7): both the `BASH_FUNC_f%%` and `BASH_FUNC_f()` spellings are now exported and imported ([#21402](https://github.com/can1357/oh-my-pi/pull/21402) by [@jchanghong023](https://github.com/jchanghong023)).
- Fixed `@path` imports in `APPEND_SYSTEM.md` and `SYSTEM.md` being inserted into the system prompt as literal text instead of the imported file contents; an `--append-system-prompt` file path expands them too, while literal prompt text is left as is ([#17294](https://github.com/can1357/oh-my-pi/pull/17294) by [@Abelo9996](https://github.com/Abelo9996))
- Fixed provider tool descriptions being stripped off the wire when `inlineToolDescriptors` is `auto`/`on` and a custom `SYSTEM.md`, `SYSTEM_TEMPLATE.md`, or `systemPrompt` callback omits `{{toolInventory}}` ([#21939](https://github.com/can1357/oh-my-pi/pull/21939) by [@y0usaf](https://github.com/y0usaf))
- In RPC mode, a session change while a goal continuation turn's run waits on background work (for example a tree navigation) no longer starts a second continuation turn into that run. Before, the extra turn also left one continuation turn counted after the run ended, so the next turn nobody prompted did not restart the goal loop ([#21789](https://github.com/can1357/oh-my-pi/pull/21789) by [@sjawhar](https://github.com/sjawhar))
- Fixed `--model` failing with `Model "…" not found` for a model an extension registers when its id has a colon that is not a thinking level, such as a gateway's `auto:eea`; it now resolves once extensions load, as an id without a colon does. An unknown id with a thinking suffix (`id:high`) still fails at once ([#21963](https://github.com/can1357/oh-my-pi/pull/21963) by [@rolandrabben-prog](https://github.com/rolandrabben-prog))
- Fixed multi-second startup stalls when omp runs from a temp or cache directory with thousands of entries ([#20049](https://github.com/can1357/oh-my-pi/pull/20049) by [@arfoux](https://github.com/arfoux)).
- Fixed `/tree` indenting an unbranched conversation as if it had branches when the only other branches hold entries the current filter hides (such as model-usage records)
- Fixed memory growing with every tool call in a long session: tool cards removed from the transcript (compaction, session switch, fork, resume, a closed subagent view) are now released ([#22013](https://github.com/can1357/oh-my-pi/pull/22013) by [@H4vC](https://github.com/H4vC))
- Fixed finished bash runs staying in memory for the whole session through their transcript results ([#22014](https://github.com/can1357/oh-my-pi/pull/22014) by [@H4vC](https://github.com/H4vC))
- Fixed sessions that used the edit tool, subagents included, staying in memory after they ended; an edit that streamed its arguments but never ran is now cleaned up with its session ([#22012](https://github.com/can1357/oh-my-pi/pull/22012) by [@H4vC](https://github.com/H4vC))
- Fixed a batch `task` subagent that was started early while the call streamed, then dropped because the finished call changed, staying behind as a `parked` child with no output that never reported to its parent; it now ends as a killed agent ([#22001](https://github.com/can1357/oh-my-pi/issues/22001))
- Fixed subagent turns that stop after a tool result without answering or yielding being treated as successful or leaving their parent without a failure notice ([#22001](https://github.com/can1357/oh-my-pi/issues/22001))
- Fixed providers routed through an auth gateway (`transport: pi-native`) losing their gateway-listed models after a restart loaded them from the model cache ([#21930](https://github.com/can1357/oh-my-pi/issues/21930))
- Fixed `yield` answering only "expected object, received string" when `data` is a string of malformed JSON; the error now includes the parse failure and asks for the object or array itself ([#21982](https://github.com/can1357/oh-my-pi/pull/21982) by [@alphastorm](https://github.com/alphastorm))
- Fixed raw `read` ranges of text ending in a newline reporting a line number past the returned lines ([#21873](https://github.com/can1357/oh-my-pi/issues/21873))
- Fixed the daemon staying on an old build after an upgrade when tool steps were open at session start: a newer session now keeps retrying the upgrade with backoff while its connection lives, and deferred upgrades are logged ([#21943](https://github.com/can1357/oh-my-pi/issues/21943))
- Fixed `:raw` reads whose ranges all start past the end of the file returning an empty result instead of the beyond-end notice ([#21983](https://github.com/can1357/oh-my-pi/pull/21983) by [@alphastorm](https://github.com/alphastorm))
- Fixed `omp worktree clear` failing for unprivileged users on retained overlayfs workspaces whose mount was already gone ([#21749](https://github.com/can1357/oh-my-pi/issues/21749))
- Fixed the Nix package keeping an unused second copy of the native addon (146 MiB on x86_64-linux) in its runtime closure ([#22000](https://github.com/can1357/oh-my-pi/pull/22000) by [@shgew](https://github.com/shgew))
- Fixed auto-compaction in a session that used `eval` rewriting the whole session file to correct the compaction's token count, which froze the UI for seconds on large sessions; the divider's after-count, `/compact` included, now counts the eval state note from the start ([#21926](https://github.com/can1357/oh-my-pi/pull/21926) by [@will-bogusz](https://github.com/will-bogusz))

## [19.4.6] - 2026-12-06

### Fixed

- Fixed `/tree`'s Branches graph and the rewind page's branch map counting usage records, sampling changes and extension state (subagent spend, session exits) as branches, which buried a session's real branches under dozens of empty "nothing new yet" lanes
- Fixed the eval `commit` docs describing `commit()`'s result as `{ id, head, scope }`; it returns `sha`, `parent`, `subject`, `paths`, `indexNotes` and `remaining` ([#21979](https://github.com/can1357/oh-my-pi/pull/21979) by [@alphastorm](https://github.com/alphastorm))
- Fixed the rewind page's sibling column stopping at a prompt when a usage record was journaled under it after the reply
- Fixed a session waiting on a keyring prompt (e.g. an unanswered Secret Service unlock dialog) holding `agent.db`'s write lock for as long as the prompt stayed open, so every other omp start failed with `database is locked`; that failure now also says to close older omp sessions ([#21953](https://github.com/can1357/oh-my-pi/issues/21953))
- Fixed auto-compaction replaying a failed Anthropic server-side (`remote`) compaction several times, each after the provider's own retries, before trying the next method in `compaction.methodOrder`; it now moves to the next method after the first failure, instead of blocking the session for minutes ([#21885](https://github.com/can1357/oh-my-pi/issues/21885))
- Fixed pasting a Windows path (Explorer's quoted "Copy as path", `~\…`, `notes\mem\…`) or an `@` file mention of one opening the "Secret detected" dialog ([#21949](https://github.com/can1357/oh-my-pi/issues/21949), [#21965](https://github.com/can1357/oh-my-pi/issues/21965))
- Reading a bare `mcp://` now lists every connected MCP server's resources and URI templates instead of failing with `mcp:// URL requires a resource URI` ([#21957](https://github.com/can1357/oh-my-pi/issues/21957))
- Fixed a `find.enabled: auto` judge rejection that lands while the first request is in flight rewriting the system prompt on prefix-bound thinking models, which failed the next request with `Invalid signature in thinking block` ([#21918](https://github.com/can1357/oh-my-pi/issues/21918))
- Fixed Ghidra analysis on Windows opening a console window for each database when it uses the managed PyGhidra environment ([#21895](https://github.com/can1357/oh-my-pi/issues/21895))
- Fixed `agent://` saying "No final output yet" for a main agent, which never publishes one ([#21947](https://github.com/can1357/oh-my-pi/pull/21947) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Fixed `agent://` for a finished `/tan` showing its progress and "No final output yet" instead of its report ([#21946](https://github.com/can1357/oh-my-pi/pull/21946) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Fixed an agent's report being replaced by its closing "marked the todo done" line when a todo reminder arrived after it reported ([#21945](https://github.com/can1357/oh-my-pi/pull/21945) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Fixed the macOS `computer` tool's `apps.open` returning no sign that the app it opened without `activate` came in front of yours anyway: the result now holds your app in `inFrontOf` and the run output names both apps, so a script opening several items can stop at the first that does ([#21929](https://github.com/can1357/oh-my-pi/pull/21929) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed resuming large sessions being slow on Windows ([#21922](https://github.com/can1357/oh-my-pi/pull/21922) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed "Background job limit reached" not saying which agents hold the running jobs: it now lists them with a count each ([#21834](https://github.com/can1357/oh-my-pi/pull/21834) by [@itskaism](https://github.com/itskaism))
- Fixed the shared browser's start error showing Chrome's "Failed to create a ProcessSingleton" output when another browser, such as an older omp version's shared browser, still holds the project's browser profile; the error now names that browser and its pid (not on Windows) ([#21847](https://github.com/can1357/oh-my-pi/pull/21847) by [@tuschla](https://github.com/tuschla))

## [19.4.5] - 2026-12-05

### Added

- Every saved-reset spend attempt, automatic or from `/usage reset` and `omp usage reset`, is now recorded in the omp log, so it shows which process spent an account's reset and why ([#19626](https://github.com/can1357/oh-my-pi/pull/19626) by [@will-bogusz](https://github.com/will-bogusz))
- Added the local omp version to `omp auth-broker status`, flagging a broker that runs a different version ([#19592](https://github.com/can1357/oh-my-pi/pull/19592) by [@will-bogusz](https://github.com/will-bogusz))
- Added `usage.refreshInterval` (`30s`, `1m`, `5m`, `off`): how often omp polls provider usage endpoints for the status-line quota and account ranking; `off` stops background polls ([#21208](https://github.com/can1357/oh-my-pi/issues/21208), [#20812](https://github.com/can1357/oh-my-pi/issues/20812))
- Added `fallbackImageCountBudget` to `models.yml`: the per-request image limit for models no catalog rule or `imageCountBudget` covers (default 5), or `off` to send every image ([#20477](https://github.com/can1357/oh-my-pi/issues/20477))
- `/resume` folds a conversation's rewinds, edits and retries into one row that resumes its newest branch ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))
- `/tree` has a Branches graph of where the session's branches part and end, and opens on it once a session has branched; Alt+B (`app.tree.graph`) swaps between it and the entry list, keeping the selection, and Tern shows the graph beside every tab ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))
- In Tern, `/rewind` docks a clickable map of the current branch's split points, each counting the branches (and forked sessions) that leave it; fork columns count the branches under them ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))
- Alt+E in `/resume` unfolds a conversation into its tree: the prompt each branch split after, and each resumable branch named by what it asked next ([#21826](https://github.com/can1357/oh-my-pi/issues/21826))

### Changed

- `/` command autocomplete ranks commands by frecency: recent uses count more than old ones, so commands you have stopped using drift down

### Fixed

- Fixed the browser's in-page dialog watcher renewing the page's user activation twice a second during runs, which let pages open popups and pass other activation checks no one made
- Fixed a PDF a link opened in a relay tab not being saved as the tab's download when Chrome's viewer took longer than 1.5s to show it
- Fixed `pty` commands and services ended by a signal exiting before the programs they ended were gone
- Fixed eval cells on a slow machine dropping file changes from their result while the change tracker was still starting
- Fixed pasting a Chinese or other non-Latin sentence with an English word in it (`为什么我的Docker容器启动之后马上就退出了`) opening the "Secret detected" dialog as a high-entropy token ([#21845](https://github.com/can1357/oh-my-pi/issues/21845))
- Fixed folded `ask` questions highlighting the options you did not pick; the picked option now carries the highlight ([#21602](https://github.com/can1357/oh-my-pi/issues/21602))
- Fixed the browser `tab.frame()` miss listing a malformed iframe URL with its raw control characters, and log redaction keeping credentials in an unparseable URL whose password holds `/` or `@`
- Fixed a saved reset the provider applied being recorded and reported as an error when omp then failed to write its reset marker
- Fixed isolated runs outside Git rejecting their own patch when a file's timestamp changed but its contents did not ([#21818](https://github.com/can1357/oh-my-pi/pull/21818) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed two Evals starting together on Windows failing or hanging while both set up the touch hook ([#21819](https://github.com/can1357/oh-my-pi/pull/21819) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed ACP `session/new`, `session/load` and `session/resume` failing on Windows when the client passes a `\\?\`-prefixed cwd ([#21783](https://github.com/can1357/oh-my-pi/issues/21783), [#21788](https://github.com/can1357/oh-my-pi/pull/21788) by [@koeria](https://github.com/koeria))
- Bash utility builtins (`touch`, `cp`, `mkdir`, …) keep non-UTF-8 file name operands as the bytes the shell expanded instead of replacing them with U+FFFD ([#21785](https://github.com/can1357/oh-my-pi/issues/21785), [#21786](https://github.com/can1357/oh-my-pi/pull/21786) by [@zhaob1n](https://github.com/zhaob1n))
- Sessions launched with flags are resumed again after a Rex restart: the OSC 7577 resume report puts `--restore` right after the command ([#21769](https://github.com/can1357/oh-my-pi/issues/21769), [#21787](https://github.com/can1357/oh-my-pi/pull/21787) by [@koeria](https://github.com/koeria))
- A kept-alive subagent restarted by an advisor now delivers its revised result to the parent when it consumed a parent steer ([#21768](https://github.com/can1357/oh-my-pi/issues/21768), [#21806](https://github.com/can1357/oh-my-pi/pull/21806) by [@koeria](https://github.com/koeria))
- A new session whose memory context reset fails (Mnemopi, Hindsight) keeps answering prompts instead of going silent ([#21762](https://github.com/can1357/oh-my-pi/pull/21762) by [@sjawhar](https://github.com/sjawhar))
- Fixed a background job or subagent's status chip appearing inside longer words in replies (a job named `run` chipped "running"), and inside code, paths and links
- Fixed macOS background drags reporting success when their slider or scroll bar did not move; a web slider finished by a press at the release has its value named in the drag's output ([#19195](https://github.com/can1357/oh-my-pi/pull/19195) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `computer` results repeating the macOS secure-input note on every run while a password field kept focus; it now comes in full with the first run after secure input turns on or its holder changes, and later runs while it holds carry a one-line reminder ([#21667](https://github.com/can1357/oh-my-pi/pull/21667) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `eval` results leaving out the cell's `log()` lines, which reached only the user's status display, so a cell that only logged read as `(no output)` to the model; the result now carries them after the printed text, in Python and JavaScript ([#21678](https://github.com/can1357/oh-my-pi/pull/21678) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.waitFor` and `tab.waitForSelector` (and their frame versions) given a `timeout` waiting it out on a selector Chromium cannot parse; they fail at once, as without one ([#21662](https://github.com/can1357/oh-my-pi/pull/21662) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the browser tool's `tab.frame()` refusing a miss without saying which frames exist on Chromium, WebKit and Tern tabs: the refusal lists the page's child frames by name and URL, without each URL's query or fragment, and names the `iframe[src*="…"]` selector that picks a frame by part of its `src` ([#21795](https://github.com/can1357/oh-my-pi/pull/21795) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed DeepSeek V4.1 Flash getting its snapcompact archive as image frames whose 8px glyphs it can barely read: it now reads the archive's text, as a model without image input does, and its own snapcompact compaction sizes the archive by that text. Screenshots and other images it is sent still go as images ([#21647](https://github.com/can1357/oh-my-pi/pull/21647) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the compaction check before a resumed session's first request, and the fit check for a retry or switch onto a model on another compaction boundary, counting a snapcompact archive's frames for a model that reads its text instead (a model without image input, or DeepSeek V4.1 Flash) ([#21647](https://github.com/can1357/oh-my-pi/pull/21647) by [@will-bogusz](https://github.com/will-bogusz))
- A snapcompact archive is now re-rendered in the frame shape of the model reading it after a model switch, from its kept text, instead of sending the frames drawn for the model that compacted: a Gemini model after GPT gets Gemini's 2048 px frames, and a model given its own `snapcompactShape` gets that shape. Switching back sends the original frames. When no installed font can draw that model's frames, it reads the archive as text within its share of the window, as compaction falls back to text ([#19620](https://github.com/can1357/oh-my-pi/pull/19620) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a subagent's `browser.open` taking over a tab another agent opened under the same name: it drove the other agent's page, or, on another browser, was told to close it. The open is now refused and names the agent that holds the tab; a subagent can still reuse a tab its parent opened, as it is ([#21676](https://github.com/can1357/oh-my-pi/pull/21676) by [@will-bogusz](https://github.com/will-bogusz))
- The `computer` tool's guidance now says `UserIntervened` also comes from Windows takeovers, which wait for you to pause before they start ([#20019](https://github.com/can1357/oh-my-pi/pull/20019) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed quitting printing the "Resume this session with" hint before omp finished handing the terminal back, so the last screen update and terminal resets landed after the hint; `/restart` likewise waits for the hand-back before starting the new process ([#21829](https://github.com/can1357/oh-my-pi/pull/21829) by [@oshinop](https://github.com/oshinop))
- Fixed Auto-Learn capture running indefinitely in the background: each capture stops after `autolearn.maxTurns` model requests (default 10), or earlier when it keeps repeating a tool call, and shows a notice saying why ([#21828](https://github.com/can1357/oh-my-pi/issues/21828))
- Fixed Node and Bun programs run from the bash tool in an interactive Windows session reporting `process.connected` as `true`, because they inherited omp's restart-supervisor IPC channel ([#21748](https://github.com/can1357/oh-my-pi/issues/21748))

## [19.4.4] - 2026-12-04

### Added

- The model hub (Alt+M) shows the price vs intelligence chart atop the All models screen's side column when the terminal is wide enough

### Changed

- `/settings` now explains that turning off Todo Reminders also turns off Mid-Run Todo Nudges ([#21649](https://github.com/can1357/oh-my-pi/pull/21649) by [@freeformz](https://github.com/freeformz))
- `--help` lists OpenCode Zen and Umans AI Coding Plan under their new names, OpenCode Console and Umans AI
- Model frontier charts color models assigned to a role as their own "Assigned" group and name the roles on hover; the smartest/cheapest/fastest labels are gone

### Fixed

- Fixed hashline edits that repeat a file's `[path]` header writing the second section's first rows into the first section's last edit (follow-up to [#21606](https://github.com/can1357/oh-my-pi/pull/21606))
- Fixed the hashline "never displayed" rejection not saying when to re-read with `:raw` (follow-up to [#21606](https://github.com/can1357/oh-my-pi/pull/21606))
- Bash and eval no longer wait for daemon startup when the operating system denies access to the daemon socket ([#21720](https://github.com/can1357/oh-my-pi/pull/21720) by [@mrcfps](https://github.com/mrcfps)).
- Fixed `ask` dialogs (extension `askDialog`, `/ratchet` approvals) cutting a long question to four rows with no visible way to read the rest: a `Ctrl+O expand`/`collapse` hint now shows under the cut text ([#21743](https://github.com/can1357/oh-my-pi/issues/21743))
- Fixed `bun run dev` on Windows failing with `ENOENT … Could not change directory to "packages/coding-agent"`
- Fixed the `computer` tool guide not saying that `windows()` record ids are strings, so agents compared them with numbers (`w.id === 39452`) and never matched ([#21677](https://github.com/can1357/oh-my-pi/pull/21677) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed fuzzy replace-all hanging on empty files or trailing blank lines ([#21620](https://github.com/can1357/oh-my-pi/pull/21620) by [@dogac-fal](https://github.com/dogac-fal))
- In Tern, turning the Agents tray off and back on now updates the cards of agents that finished meanwhile, and the HUD pills count agents while the tray is off ([#21582](https://github.com/can1357/oh-my-pi/pull/21582) by [@Xytronix](https://github.com/Xytronix))
- Extensions that handle `session.compacting` now merge their `context` and `preserveData` instead of the last handler discarding the others ([#20004](https://github.com/can1357/oh-my-pi/issues/20004), [#21546](https://github.com/can1357/oh-my-pi/pull/21546) by [@JamieJ5926](https://github.com/JamieJ5926))
- Fixed browser `tab.extract({format: "text"})`, and Python `tab.extract(format="text")`, failing with "produced empty [object Object] content": an options object passed alone is read as the options, and an unknown format such as `"outline"` is refused with the valid ones named ([#21658](https://github.com/can1357/oh-my-pi/pull/21658) by [@will-bogusz](https://github.com/will-bogusz))
- A selective commit no longer adopts a staged rename when more than one source or destination matches, so a file staged independently is left as is with a note instead of being overwritten (follow-up to [#20298](https://github.com/can1357/oh-my-pi/issues/20298), [#21693](https://github.com/can1357/oh-my-pi/pull/21693) by [@jchanghong023](https://github.com/jchanghong023))
- Legacy Streamable HTTP MCP servers that send notifications without event ids, or that close their notification stream after each event, keep delivering notifications: omp reopens the stream instead of going silent ([#21699](https://github.com/can1357/oh-my-pi/pull/21699) by [@jchanghong023](https://github.com/jchanghong023))
- A `*** Paste` after a rejected `*** Cut` reports that nothing is cut instead of moving the block of an earlier cut ([#21692](https://github.com/can1357/oh-my-pi/pull/21692) by [@jchanghong023](https://github.com/jchanghong023))
- A bash script read from standard input no longer runs a half-parsed command or here-document when a line exceeds the input limit ([#21691](https://github.com/can1357/oh-my-pi/pull/21691) by [@jchanghong023](https://github.com/jchanghong023))
- A subagent that `omp --restore` revives and that answers with `yield` reaches its parent once, as its job, instead of a second time as `<id>-2` ([#21739](https://github.com/can1357/oh-my-pi/pull/21739) by [@AdamDureyAtWillship](https://github.com/AdamDureyAtWillship))
- Fixed models found by `openai-models-list`, `proxy` or `litellm` discovery sending no `reasoning_effort` when another provider's bundled row for the same model does not take it, which showed once `compat.thinkingFormat`, `compat.reasoningDisableMode` or `type` stopped thinking probes ([#21664](https://github.com/can1357/oh-my-pi/pull/21664) by [@byhow](https://github.com/byhow))
- Fixed models found by `openai-models-list` discovery sending the `reasoning_effort` values another provider's bundled row for the same model uses (for example `high` in place of `xhigh`) instead of the levels you picked ([#21664](https://github.com/can1357/oh-my-pi/pull/21664) by [@byhow](https://github.com/byhow))
- Pasting several image paths or Finder file URLs and pressing Enter immediately now submits with every attachment in the draft instead of a partial batch, and a pasted video whose preview fails keeps its original path in the same submission ([#21701](https://github.com/can1357/oh-my-pi/pull/21701) by [@jchanghong023](https://github.com/jchanghong023)). Esc or Ctrl+C cancels a paste that is still loading, keeping its unloaded paths as text, and a video preview gives up after 30 seconds
- Fixed the browser relay's "No local omp browser relay found" error sending agents to open Chrome when it was already open; it now lists each repair, including re-registering the native host without restarting Chrome, and flags a native host launcher that cannot run ([#21663](https://github.com/can1357/oh-my-pi/pull/21663) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp browser-relay install` leaving a native host launcher that had lost its execute permission, so Chrome still could not start the relay ([#21663](https://github.com/can1357/oh-my-pi/pull/21663) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `tab.extract()` failing with "found no readable content" on pages with little article text, such as a sign-in form; it now returns the page's text in every browser backend ([#21657](https://github.com/can1357/oh-my-pi/pull/21657) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `request(id)` returning GraphQL (`application/graphql`) and NDJSON (`application/x-ndjson`) response bodies as `{ base64 }` instead of text ([#21666](https://github.com/can1357/oh-my-pi/pull/21666) by [@will-bogusz](https://github.com/will-bogusz))
- A tool call whose arguments have the wrong types (for example `edit` with `edits` as a string) shows the generic tool card instead of crashing omp
- In Tern with Fold work on, background-job notices and late diagnostics fold into the work run around them instead of splitting it
- A memory embedding model load that times out no longer leaves the stuck worker leased: the next load starts on a fresh worker, and the daemon stops a worker that never finishes starting
- The Transformers and speech-to-text runtimes reinstall when an earlier install left their native packages missing, instead of failing every load
- LSP rename in a workspace reached through a symlink or junction names files as the language server opened them, so the renamed file's open document is closed instead of left stale
- Models listed by hand in `models.json` for a custom provider no longer take another provider's `reasoning_effort` settings for the same model, so the thinking level you pick is sent
- A retry that ends because the retry budget ran out, a refusal, or a hard error now also names the fallback models skipped because their context window could not hold the conversation
- Browser `tab.extract()` text no longer includes hidden content (closed `<details>`, `hidden`, `display:none`, `aria-hidden`), matching its markdown, and a selection holding only hidden content returns nothing
- With symlinked ancestors, LSP rename reports that the link itself moved rather than its target, and a dangling final symlink is moved instead of being reported missing ([#21698](https://github.com/can1357/oh-my-pi/pull/21698) by [@jchanghong023](https://github.com/jchanghong023))
- Parallel `web_search` and URL reading use Parallel's GA `/v1/search` and `/v1/extract` endpoints and its new MCP host instead of the beta endpoints ([#21601](https://github.com/can1357/oh-my-pi/pull/21601) by [@RowanAldean](https://github.com/RowanAldean))
- A browser relay chat whose Chrome service worker died without disconnecting no longer leaves its `omp --mode rpc` process running: the native host stops it after 5 minutes without a heartbeat ([#21726](https://github.com/can1357/oh-my-pi/issues/21726), [#21741](https://github.com/can1357/oh-my-pi/pull/21741) by [@koeria](https://github.com/koeria))
- Fixed parked task subagents keeping their disposed session and tool output in memory when spawned with a per-call `model` or under `models.offline` ([#21723](https://github.com/can1357/oh-my-pi/issues/21723))
- Fixed the Agent Hub hiding a running security scan's coordinator and reviewers; the scan's spend now counts toward the session's subagent spend ([#21715](https://github.com/can1357/oh-my-pi/issues/21715))
- Fixed stdio MCP servers of both protocol eras built on the TypeScript SDK v2 (e.g. `@upstash/context7-mcp`) being recorded as handshake-era and started once per session instead of shared ([#21673](https://github.com/can1357/oh-my-pi/issues/21673))
- A prewalk handoff off Gemini sends the next model its tool descriptions, so Bedrock no longer rejects the first request after the handoff ([#21651](https://github.com/can1357/oh-my-pi/pull/21651) by [@akhosravian](https://github.com/akhosravian))
- OSC 7577 session restore and `/restart` name the launcher you started omp through (e.g. mise's `latest/omp`, Homebrew's `bin/omp`) instead of its versioned install path, so terminals can still resume the session after the old version is pruned ([#21641](https://github.com/can1357/oh-my-pi/issues/21641))
- Fixed unseen-line edit rejections to ask for the exact range to anchor, with `:raw` when a line was truncated ([#21606](https://github.com/can1357/oh-my-pi/pull/21606) by [@Xytronix](https://github.com/Xytronix))
- Fixed a malformed op header at the top of a section (`PUT 184*=192:`) being reported as a body row with no hunk header; it is now reported as a malformed header with the valid op shapes ([#21606](https://github.com/can1357/oh-my-pi/pull/21606) by [@Xytronix](https://github.com/Xytronix))
- Fixed prompt history failing every write ("Prompt history could not be saved"), across restarts too, once its full-text index was damaged: the failing write now quarantines the store, copies its readable prompts into a fresh one and retries ([#21611](https://github.com/can1357/oh-my-pi/pull/21611) by [@Xytronix](https://github.com/Xytronix))
- Fixed notebook edits saving new cells without IDs and rounding some unchanged metadata decimals to the wrong value ([#21621](https://github.com/can1357/oh-my-pi/pull/21621) by [@dogac-fal](https://github.com/dogac-fal)).
- Fixed files that Git checks out through Bash or eval (`git worktree add`, `clone`, `checkout`, `switch`, `reset`) appearing as Write or Edit cards and being recorded for `/commit`. A file is skipped only when it changed exactly as Git's latest checkout, reset, merge or pull changed it; discarding uncommitted work, or writing and committing in one command, still shows ([#21612](https://github.com/can1357/oh-my-pi/issues/21612))
- `/debug` → Clear: artifact cache removes only saved tool outputs from sessions unused for 30 days. It keeps transcripts, subagent transcripts, drafts, `/btw` conversations, and all other files. The confirmation counts saved tool outputs ([#21361](https://github.com/can1357/oh-my-pi/issues/21361), [#21475](https://github.com/can1357/oh-my-pi/pull/21475) by [@sjawhar](https://github.com/sjawhar)).
- An approved plan tells the agent to track its steps with `todo` again when the `todo` tool is enabled ([#21583](https://github.com/can1357/oh-my-pi/pull/21583) by [@Xytronix](https://github.com/Xytronix))
- The leftover-process reminder no longer suggests `o2ctl services add` when `launch.enabled` is off, where that command always fails ([#21583](https://github.com/can1357/oh-my-pi/pull/21583) by [@Xytronix](https://github.com/Xytronix))
- The edit, `recall`, `memory_edit`, `security_scan`, autoresearch and output-shaping prompts no longer state tool names, error messages, fields and thresholds the code does not have ([#21583](https://github.com/can1357/oh-my-pi/pull/21583) by [@Xytronix](https://github.com/Xytronix))
- `openai-models-list`, proxy, and LiteLLM fallback discovery now read a row's flat `context_window`, so a gateway model whose id is absent from the bundled catalog no longer shows the 128K discovery default when it advertises a larger window ([#21581](https://github.com/can1357/oh-my-pi/pull/21581) by [@rmagur1203](https://github.com/rmagur1203)).
- Find previews no longer crash OMP when `grep_keywords` is not an array of strings ([#21566](https://github.com/can1357/oh-my-pi/pull/21566) by [@sauerdaniel](https://github.com/sauerdaniel)).
- In Tern with Fold work on, an IRC message (a parent agent's message, an incoming DM, an auto-reply, relayed or pool traffic) no longer splits the work run around it into separate `Worked for` rows: it folds into the run as a note ([#21508](https://github.com/can1357/oh-my-pi/pull/21508) by [@Xytronix](https://github.com/Xytronix))
- Antigravity CLI login over RPC now directs users to the terminal UI for masked authorization codes instead of telling them to retry ([#21554](https://github.com/can1357/oh-my-pi/issues/21554)).
- When a rate-limit wait ends a retry and every fallback model was skipped because its context window could not hold the conversation, the error now names those fallbacks ([#21531](https://github.com/can1357/oh-my-pi/issues/21531), [#21568](https://github.com/can1357/oh-my-pi/pull/21568) by [@JamieJ5926](https://github.com/JamieJ5926)).
- The ask card stays within a one- or two-row dock instead of drawing past the terminal, leaving the composer on screen ([#12398](https://github.com/can1357/oh-my-pi/issues/12398), [#21486](https://github.com/can1357/oh-my-pi/pull/21486) by [@JamieJ5926](https://github.com/JamieJ5926))
- Memory recall and shutdown no longer hang indefinitely when the local embedding worker never finishes starting; the load fails after 15 minutes instead ([#12276](https://github.com/can1357/oh-my-pi/issues/12276), [#21552](https://github.com/can1357/oh-my-pi/pull/21552) by [@JamieJ5926](https://github.com/JamieJ5926)).
- In RPC mode, a client that stops reading stdout can no longer fill the disk or keep the process from exiting: the output spool holds at most 128 MiB of undelivered output, and shutdown gives up on pending output after 30 seconds without progress, exiting with code `1` ([#21437](https://github.com/can1357/oh-my-pi/pull/21437) by [@Xytronix](https://github.com/Xytronix))

## [19.4.3] - 2026-12-04

### Added

- Added the `compat.supportsNoneToolChoice` boolean option to the `models.yml` schema for Anthropic-compatible endpoints that ignore `tool_choice: { type: "none" }` ([#21592](https://github.com/can1357/oh-my-pi/pull/21592) by [@eggpeat](https://github.com/eggpeat)).
- "Progress updates instead of summaries" setting (Model → Thinking): Claude Fable 5, Mythos 5.1+, Opus 5.5 and Sonnet 5.5 show short notes between tool calls in place of thinking summaries.
- "Anthropic Cache Keepalive" setting (Model → Retry & Fallback): keeps a Claude subscription session's prompt cache warm while you are active, where Anthropic offers it.
- Added `tools.approvalKeys: strict` so approval prompts ignore Enter and the arrow keys and answer only to a click, the approve key (Ctrl+Enter) or Esc ([#21419](https://github.com/can1357/oh-my-pi/issues/21419))
- Added `agent://peers` details (cwd, session file and ID, last activity) and `agent://peers?json` ([#21567](https://github.com/can1357/oh-my-pi/issues/21567))
- Added `--agent-name <name>` to set the agent name that rule `agents` scoping matches in `--mode rpc` / `-p` sessions ([#21415](https://github.com/can1357/oh-my-pi/issues/21415))
- Added a per-pool `freshAgents` option to eval `workpool()` (Python `fresh_agents`) that overrides `eval.workpool.freshAgents` ([#16699](https://github.com/can1357/oh-my-pi/issues/16699))
- Added `eval.envPassthrough.names` and `eval.envPassthrough.prefixes` to pass extra environment variables to Python eval kernels; provider API keys stay blocked ([#14960](https://github.com/can1357/oh-my-pi/issues/14960))
- Added an `inject` option to the RPC `btw` command; the completed `btw_record` frame carries the parsed `<inject>` prompt ([#21389](https://github.com/can1357/oh-my-pi/issues/21389))
- Added `/session unpin` to drop an account pinned with `/session pin` ([#21368](https://github.com/can1357/oh-my-pi/issues/21368))
- Added opt-in `input.confirmClear` (`off` / `double` / `confirm`) so Ctrl+C asks before clearing a non-empty prompt ([#21547](https://github.com/can1357/oh-my-pi/issues/21547))
- Added opt-in `input.confirmInterrupt` so Esc asks before stopping a running main-agent turn ([#21229](https://github.com/can1357/oh-my-pi/issues/21229))
- Added a `platforms` field to MCP server entries; servers for other operating systems are skipped and listed under "Other platforms" in `/mcp list` ([#20909](https://github.com/can1357/oh-my-pi/issues/20909))
- Added `--only-mcp <names>` and `mcp.allowedServers` to limit a session to named MCP servers ([#19573](https://github.com/can1357/oh-my-pi/issues/19573))
- Added `lsp.projectConfig`, `lsp.localBinaries` and `lsp.workspaceDiagnostics` (user config only) to stop a project from supplying LSP config, server binaries, or workspace diagnostic commands ([#18204](https://github.com/can1357/oh-my-pi/issues/18204))
- Added `task.maxEffortByModel` to cap subagent thinking effort per model, including retry fallbacks ([#16728](https://github.com/can1357/oh-my-pi/issues/16728))
- The AutoQA consent prompt now shows the report it would send before you allow sharing ([#17217](https://github.com/can1357/oh-my-pi/issues/17217))
- Added agent frontmatter `memory: false` to run a subagent without memory recall, memory tools, or auto-learn ([#19785](https://github.com/can1357/oh-my-pi/issues/19785))
- Added `task.peerMessaging`; set it to `false` to stop subagents messaging peers and the main agent ([#20963](https://github.com/can1357/oh-my-pi/issues/20963))
- Added `live.sleepPrevention` (`off`/`idle`/`display`) to keep the machine awake for a connected `/live` call ([#21221](https://github.com/can1357/oh-my-pi/issues/21221))
- Added `tui.titlePrefix` to put a marker (e.g. a per-profile emoji) in front of the live terminal title ([#20839](https://github.com/can1357/oh-my-pi/issues/20839))
- Added `launch.ownerNotifications`; set it to `false` so bash services stay in `proc://` without sending exit or notify events to a session ([#21015](https://github.com/can1357/oh-my-pi/issues/21015))
- Added `mcp.acpServers` to load named on-disk MCP servers into ACP sessions alongside the host's `mcpServers` ([#16783](https://github.com/can1357/oh-my-pi/issues/16783))
- Extensions can hide skills from the `<skills>` listing with `ctx.hideSkill(name)` / `ctx.unhideSkill(name)` and read `ctx.skills`; hidden skills stay loadable ([#21279](https://github.com/can1357/oh-my-pi/issues/21279))
- Extensions can read the composer's Vim mode, pending command and Visual selection through `ctx.ui.composer.vimState()` and `onVimChange()` ([#20861](https://github.com/can1357/oh-my-pi/issues/20861))
- Extensions can answer tool approvals on the user's behalf, for example from another device; the first answer wins and the terminal dialog closes with a notice ([#21356](https://github.com/can1357/oh-my-pi/pull/21356) by [@Rinai-R](https://github.com/Rinai-R))

### Fixed

- On Windows the bash tool resolves paths the way Git Bash does: `test -x`, `ls`, `stat` and running `dir/java` find `dir/java.exe`, so Gradle, `gradlew` and Maven accept `JAVA_HOME`; `/usr/bin`, `/bin` and `/etc` reach Git's install, so `/usr/bin/env` and `#!/usr/bin/env` scripts run; and `/tmp` is the temp directory in shell builtins as in the utilities ([#18937](https://github.com/can1357/oh-my-pi/issues/18937))
- Fixed `tui.autoGraph` chart category names running into the bars, and bold group names into their members, when the chart sets in DejaVu Sans ([#16623](https://github.com/can1357/oh-my-pi/issues/16623))
- Plan Review's `a` annotates the plan line the cursor is on, so after End it reaches the plan's final lines and every line of a plan taller than the screen can be annotated ([#21394](https://github.com/can1357/oh-my-pi/issues/21394), [#21496](https://github.com/can1357/oh-my-pi/pull/21496) by [@JamieJ5926](https://github.com/JamieJ5926))
- `/login` shows the sign-in link under the dialog box without borders, so selecting it in the terminal copies only the URL ([#21550](https://github.com/can1357/oh-my-pi/issues/21550))
- Resumed sessions reuse the memory block from their first request, so a lesson learned in another session no longer rewrites the prompt cache ([#15704](https://github.com/can1357/oh-my-pi/issues/15704), [#21557](https://github.com/can1357/oh-my-pi/pull/21557) by [@JamieJ5926](https://github.com/JamieJ5926))
- Fixed subagents in the parent's working directory editing the wrong checkout: they are told where relative paths resolve and to use absolute paths for another checkout ([#13370](https://github.com/can1357/oh-my-pi/issues/13370))
- Fixed attached sessions launching redundant daemons during an in-place daemon upgrade or after a daemon exit ([#21595](https://github.com/can1357/oh-my-pi/issues/21595))
- Fixed browser `tab.type()` refusing a field whose focus handler opens a picker with its own input; the keys now go to the picker's input, as a user's would
- Fixed relay `tab.waitForDownload()` returning a download that finished before the wait without letting the site start more downloads, so Chrome's "download multiple files" prompt could still appear
- Fixed an ACP client disconnecting right after `session/new` causing an unhandled error when omp sent the session's first updates
- Fixed `/fork pane` and `/fork tab` in Herdr desktop app terminals reporting that no multiplexer was detected; they now open the fork as a pane of the current tab or a new tab of the current space ([#21387](https://github.com/can1357/oh-my-pi/issues/21387))
- Fixed thinking, replies and tool-call previews arriving only once each block finished while secret redaction is on; they stream again, holding back only text that may still be part of a secret
- Fixed the raw SSE debug view staying empty while secret redaction is on; provider frames are now shown with secrets masked
- Fixed Bash and eval file-change previews freezing the terminal on large edits; changes that exceed the preview limit are still listed
- Fixed terminal pauses when loading Git tags in repositories with many tags
- Fixed todo "Task not found" errors to explain tasks are named by exact text and list open task labels ([#20822](https://github.com/can1357/oh-my-pi/issues/20822))
- Fixed omp crashing on startup on Windows when a junction-linked plugin is refused (e.g. inside Tern or over SSH); the plugin is now skipped with a warning ([#14315](https://github.com/can1357/oh-my-pi/issues/14315))
- Fixed Cursor sessions growing by megabytes per turn: server records are stored once in the session blob store ([#15816](https://github.com/can1357/oh-my-pi/issues/15816))
- Fixed the RPC backpressure spool growing to tens of GB by merging streaming deltas while the host lags ([#16139](https://github.com/can1357/oh-my-pi/issues/16139))
- Fixed browsers launched through `app.path` running forever after their tabs closed without `kill`; they now end with the session that opened them ([#15953](https://github.com/can1357/oh-my-pi/issues/15953))
- Fixed `/usage` showing pooled quota as available when an account's exhausted longer window blocks its shorter ones ([#20085](https://github.com/can1357/oh-my-pi/issues/20085))
- Stopped warning when default local model servers aren't running. Sessions share a one-minute retry window; manual refresh still probes immediately.
- Fixed `glob` returning nothing for names with spaces or literal braces, and explained when a path was split into several entries ([#12179](https://github.com/can1357/oh-my-pi/issues/12179))
- Fixed block edits anchored at the first `///` or `/** */` doc comment of a C#, C++, TypeScript or Java declaration being refused as a single-line block ([#16360](https://github.com/can1357/oh-my-pi/issues/16360))
- Fixed read-only task subagents arming prewalk and getting nudges they cannot act on ([#16385](https://github.com/can1357/oh-my-pi/issues/16385))
- Fixed the daemon client respawning a daemon on every dial when it cannot bind its endpoint, writing one fatal log per attempt; start failures now back off and log once ([#19628](https://github.com/can1357/oh-my-pi/issues/19628))
- Fixed `lsp diagnostics` reporting OK while a language server is still indexing; `lsp status` shows the open progress ([#17716](https://github.com/can1357/oh-my-pi/issues/17716))
- Fixed the shared LSP daemon not saying why one server split into several identities; `lsp status` names the differing inputs ([#21540](https://github.com/can1357/oh-my-pi/issues/21540))
- Fixed terminal pauses when preparing shell command visualizations and replay
- Fixed bash results storing the whole shell trace in session files; the saved trace keeps only its newest replay records ([#21490](https://github.com/can1357/oh-my-pi/issues/21490))
- Fixed saved bash traces keeping expanded arguments and assignment values ([#18709](https://github.com/can1357/oh-my-pi/issues/18709))
- Fixed bash runs silently losing their output tail when the native output stream stopped early; the result now carries an `[output incomplete …]` notice ([#18250](https://github.com/can1357/oh-my-pi/issues/18250))
- Fixed `lsp` reporting "no pyproject.toml … in the file's directory or its parents" for files in a project outside the session directory; a root marker above the file now starts that server from PATH (never from the other project's `.venv` or `node_modules`) ([#21604](https://github.com/can1357/oh-my-pi/issues/21604))
- In a Tern pane, Stencil services (Spotlight, `omp stream`, `omp clip`, `omp skill`) use the Stencil account Tern is signed in to when omp has no Stencil `/login` or `STENCIL_API_KEY`; Tern keeps the refresh token and hands omp short-lived access tokens.
- Tool approvals answered in an ACP client are now saved in the session file like terminal approvals, so `omp stats` and session observers can see them and tell when a session is waiting on the client's permission dialog
- Pasting a file name or readable slug such as `PrayStation_POEM_6_DOME_v2.mp4` no longer triggers "Secret detected (High-entropy token)" ([#21586](https://github.com/can1357/oh-my-pi/issues/21586))
- A project's `AGENTS.md` or `CLAUDE.md` now loads when the repository root (or the working directory, outside a repository) has a name starting with `.`, such as a dotfiles repository cloned to `~/.dotfiles` ([#21590](https://github.com/can1357/oh-my-pi/issues/21590))

## [19.4.2] - 2026-12-03

### Breaking Changes

- `/slow` now toggles slow mode without arguments and accepts `on` or `off`. Use `/session info` to check slow mode and the fast tier; `/slow status` was removed.
- Replace `images.autoResize: false` with `images.noAutoResize: true` to keep attachments at their original size. Images resize by default, and the old setting is not migrated ([#18196](https://github.com/can1357/oh-my-pi/issues/18196), [#20432](https://github.com/can1357/oh-my-pi/pull/20432) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Browser `select()` now returns the selected option as `{value, label, index}`, `null` when none is selected, or an array of option objects for a multi-select, instead of an array of values.
- RPC `switch_session` now takes `sessionId` instead of `sessionPath`, using the same ID lookup as `--resume <id>`.

### Added

- An opt-in `input.confirmExit` gate (off by default) for the exit chord on an empty editor: `double` asks for a second `Ctrl+D` within a short window (like double `Ctrl+C`), and `confirm` shows a yes/no dialog whose default keeps the session ([#21378](https://github.com/can1357/oh-my-pi/issues/21378), [#21465](https://github.com/can1357/oh-my-pi/pull/21465) by [@koeria](https://github.com/koeria))
- Pasted credentials become lock chips before entering the draft. Save them by name for `@s:` autocomplete, or leave the name blank for a session-only secret. Manage saved IDs with `/secrets` or `omp secrets`. `secrets.enabled: on` also scans configured and credential-shaped values; `off` disables protection.
- Images, videos, pasted text, model tags, skills, mentions, and secrets keep their chips through the editor, queue, transcript, and RichText clipboard in omp and Tern. Numbered chips show the icon before `#N` and stay colored inside inline code.
- Replies can cite attachments, pasted blocks, and tagged models as `$$IMG1$$`, `$$VID1$$`, `$$ATT1$$`, or `$$MDL1$$`; they render as chips whose hover card previews the image, block, or model in Tern. Short pastes collapsed while drafting now send as plain text.
- Set a provider's `type` in `models.yml` to a serving engine (`vllm`, `sglang`, `tensorrt-llm`, `dynamo`, `lmdeploy`, `mlx-lm`, `mistral.rs`, `tabbyapi`, `koboldcpp`, `localai`, `xinference`, `llama.cpp`, `lm-studio`, or `ollama`) or gateway (`litellm` or `openrouter`) to give a custom-named endpoint that engine's or gateway's model rules, such as how thinking is turned off; `api` then defaults to `openai-completions`. Custom-named `ollama` and `lm-studio` discovery providers now get their engine's rules too, and a provider named after an engine (`vllm-fast`, `acme-sglang`) gets its rules without `type`. An unknown `type` or `compat.reasoningDisableMode` maps to the closest known value with a warning (`vLLM` → `vllm`, `aphrodite` → `vllm`, `none` → `none-effort`) instead of failing the file. `compat.thinkingFormat` now accepts `kimi` and `chat-template`.
- Custom OpenAI-compatible providers without a `type` now have their serving engine or gateway detected. Detection uses only GET requests with the provider's own credentials: `/models`, plus a few engine-specific routes when the model list doesn't identify the server. The provider then follows that engine's rules, as if `type` were set. Results are cached per provider and base URL for 7 days, or 1 day when nothing matched. Set `type` to skip detection or override its result.
- Reasoning models on custom OpenAI-compatible providers with no type, detected engine, or known host now learn their thinking controls from the server. The first request with thinking off sends 5 small probes at once (one per off encoding) and uses the first one that actually stops reasoning. The first request with a thinking level checks the model's own levels in the format the catalog resolved. Each direction is probed once per endpoint and model and cached in `models.db` for 30 days. To skip probing, set `type`, `compat.thinkingFormat`, or `compat.reasoningDisableMode`.
- Use `/sampling temperature|top_p|top_k <value>` to set a sampling override saved with the current session. `/sampling` shows all three values; use `default` to clear an override.
- `omp wm-bench` estimates models' reliable working-memory span by filtering and sorting progressively larger shuffled lists of up to 6,000 Korean and Chinese names, bisecting the cutoff and anchoring against measured open models.
- `omp size-bench` estimates model parameter count, dense/MoE equivalents, refusal deflation, and frequency-tier recall using incompressible Wikidata founding years and Project Gutenberg next-word memorization, calibrated on 30 open-weight models.
- Windows release executables and native addons now carry timestamped Authenticode signatures. GitHub release binaries can be verified against an attested checksum manifest with a detached signature (`SHA256SUMS.txt.p7s`).
- Eligible text changes made through Bash and eval now appear as Edit or Write cards and are preselected by `/commit` and `commit.draft()` in the destination Git worktree, including sibling worktrees and Git-backed ovnfs checkouts. This covers new files and writes by any program on Linux, and by Python, Node or Bun elsewhere. Ignored files, sensitive paths, binaries and files over 4 MiB are skipped. `ovnfs apply`, `land` and `pull` also record net text changes with a compatible ovnfs daemon.
- Use `/model` or `/switch` to change the session model, or `--model` to choose it at startup. All three accept service-tier suffixes such as `opus:fast` alongside thinking levels. The TUI commands share a picker with tier and thinking controls and still complete role aliases. `@model` and `^model` mentions can set a subagent's tier, including `:std` to override `/fast`; unsupported tiers are rejected for startup and left as plain text in mentions.
- Browser `tab.form(selector?)` summarizes form fields, labels, current values, choices and submit buttons without raw HTML and masks passwords. Browser `fill` and `type` also verify submitted values for custom controls such as date pickers and warn when the values remain unchanged.
- Browser clicks and double-clicks can wait for overlays to clear with `waitUnobscured`, including frame and element-handle clicks. Blocked clicks and inputs identify the covering element or dialog when possible.
- Browser calls report in-page dialogs as they appear. Use `tab.pageDialogs()` to list open dialogs or `tab.onDialog(fn)` inside `tab.run` to handle new ones. On macOS, browser calls also report native Chrome prompts with their text and buttons; use `browser.chromeDialogs()` to list them and `browser.answerChromeDialog()` to answer or dismiss them.
- `tab.act` opens hover menus as needed and accepts parent-qualified targets. `tab.observe()` provides paths for menu items and duplicate names so you can target the right element.
- `tab.waitForDownload()` accepts a destination folder and filename, and `tab.fetchFile()` saves a URL using the page's session. Download results report filenames, final URLs, MIME types, and completion, interruption or blocking details. PDFs opened in Chrome's viewer are saved as downloads, and downloads without an active wait report where they were saved. In relay mode, `browser.allowDownloads(origin)` permits multiple downloads for a site; download waits request that permission automatically and report when Chrome still blocks it.
- `omp stats --predictions` reports how often you accepted composer alternatives in saved sessions.
- The `usage` status segment shows how many accounts for the active model are quota-limited and when they reset. `/usage` lists the affected accounts as exhausted until reset.
- `completion(model="@<role>")` runs a configured model role: the first available model it lists answers; `retry.fallbackChains` entries are tried on failure ([#21263](https://github.com/can1357/oh-my-pi/issues/21263), [#21497](https://github.com/can1357/oh-my-pi/pull/21497) by [@JamieJ5926](https://github.com/JamieJ5926))
- SDK sessions using `restrictToolNames` can opt in to tools from their bound extensions with `allowRestrictedExtensionTools: true`, including same-name overrides and restricted subagents. These tools start active only when listed in `toolNames` ([#20291](https://github.com/can1357/oh-my-pi/issues/20291)).
- The prompt editor now supports redo outside Vim mode. The default shortcut is `Ctrl+^`, configurable with `tui.editor.redo` ([#20587](https://github.com/can1357/oh-my-pi/issues/20587), [#20712](https://github.com/can1357/oh-my-pi/pull/20712) by [@softsock](https://github.com/softsock)).
- Launchers can supply their own session UUID with `--session-id` or RPC `open_session` to open an existing session or create it if missing. The CLI also accepts the ID with `--fork` and `--no-session`, and RPC `new_session` accepts a caller-supplied `sessionId`.
- Set `providers.openaiExternalWebAccess: false` to limit OpenAI API web search to cached results without live page fetches. Healthcare models then search only their clinical index.
- MCP elicitation forms display server-provided choice labels and render Markdown emphasis and code in messages ([#21195](https://github.com/can1357/oh-my-pi/pull/21195) by [@akainth015](https://github.com/akainth015)).
- Added `local/gigaam-multilingual-v2` for local dictation in 21 languages, including Russian, Kazakh, Uzbek and Tatar, with punctuation ([#21425](https://github.com/can1357/oh-my-pi/pull/21425) by [@CherkaSSH](https://github.com/CherkaSSH)).
- `/resume` shows the provider and model of each session's last reply when available and lets you search by either ([#20513](https://github.com/can1357/oh-my-pi/pull/20513) by [@thekitaev](https://github.com/thekitaev)).
- Native frontends distinguish queued steering messages from messages waiting for the turn to yield with send and clock icons ([#21442](https://github.com/can1357/oh-my-pi/pull/21442) by [@Xytronix](https://github.com/Xytronix)).
- Native frontends preview images when you hover over their read rows, even when the image gallery is collapsed.
- ACP `tool_call` updates carry the call's intent label as `_meta.intent` (live and on session load), so clients can show it beside command and eval titles that otherwise hide it ([#21517](https://github.com/can1357/oh-my-pi/pull/21517) by [@aiguy110](https://github.com/aiguy110)).
- `prewalk.escalateTimeoutMs` (default 1000) sets how long `prewalk.auto: escalate` waits for the judge, so a judge slower than a second can still move tasks to the planning model ([#21432](https://github.com/can1357/oh-my-pi/pull/21432) by [@akhosravian](https://github.com/akhosravian))

### Changed

- A turn that loops in its reasoning is now recovered within the model request. If it still fails, the session retries the unchanged turn without adding a hidden redirect message.
- When Gemini plans for 64 headers without calling a tool, the reasoning is now kept and the turn continues within the same model request. It is no longer discarded and restarted, and no "Interrupted … planning headers" notice is shown.
- Independent tool calls in the same model reply now run in parallel. Calls that depend on earlier work still wait for it, so searches see earlier shell and file edits while unrelated tools can proceed.
- The shell's `find` walks large directory trees up to 1.8× faster.
- The eval commit helper can amend any commit that was `HEAD` when the draft was made, including your own commits. It refuses to amend if `HEAD` has since moved.
- The model switcher lists display names and shows exact `provider/id` identifiers in tooltips and in the highlighted model's thinking bar.
- Native frontends show filenames in multi-file read and edit headers instead of just a file count.
- Background Bash and eval jobs use readable IDs such as `cargo-build` and `eval-py`, with numeric suffixes for repeats.
- The all-projects `/resume` view ranks sessions by recency or search relevance rather than grouping them by folder. Each result still names its folder, and compatible Tern clients can scroll large session lists more quickly.
- Bash `pgrep`, `pkill` and `pidwait` treat unquoted pattern words as a single phrase rather than matching each word separately.
- Grouped providers in `/login` now show whether any of their sign-in methods is connected.

### Fixed

- Edits now preview and apply the final patch even when the provider skips or revises streamed arguments, instead of failing with “Missing file target” or writing a stale edit.
- The TUI no longer crashes when `read` displays a semicolon-separated path list starting with a URL or a URL result with non-URL details ([#21579](https://github.com/can1357/oh-my-pi/issues/21579)).
- Mid-prompt skill autocomplete, including after `/queue`, now uses command history to break ties between equally good matches ([#21578](https://github.com/can1357/oh-my-pi/issues/21578)).
- The full-screen `/btw` history view keeps the keys when a question or approval opens behind it, so Esc still closes it and the prompt takes the keys afterwards instead of the TUI appearing frozen ([#21573](https://github.com/can1357/oh-my-pi/issues/21573)).
- The usage status-line segment shows the Claude subscription plan (e.g. `Max 20x`) when the plan is only in the report metadata ([#21537](https://github.com/can1357/oh-my-pi/issues/21537), [#21549](https://github.com/can1357/oh-my-pi/pull/21549) by [@JamieJ5926](https://github.com/JamieJ5926))
- A `skill://` read of a name no loaded skill owns no longer rebuilds the base system prompt, so rule and context file edits made on disk no longer invalidate the prompt cache ([#21526](https://github.com/can1357/oh-my-pi/issues/21526), [#21535](https://github.com/can1357/oh-my-pi/pull/21535) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Thinking off now stops reasoning for models such as DeepSeek V4.1 Flash on a hosted SGLang app whose engine cannot be detected. These models no longer keep reasoning because they were sent `reasoning_effort: "low"`.
- `omp if-bench` no longer aborts a turn solely because the model reuses reasoning vocabulary; exact repetition still trips the loop guard.
- `/dirs` shows the workspace directories in a "Workspace Directories" report that stays visible and can be copied, instead of a status toast that expired ([#21536](https://github.com/can1357/oh-my-pi/issues/21536)).
- Repeated `/restart` on Windows no longer leaves old OMP processes holding memory. The terminal stays attached until you quit ([#21544](https://github.com/can1357/oh-my-pi/issues/21544)).
- Esc closes `/settings` and returns input to the waiting prompt even if a question or selector opened behind it ([#21522](https://github.com/can1357/oh-my-pi/issues/21522)).
- Incoming IRC messages reach busy agents immediately in `interruptMode: wait` by moving running Bash or eval work to the background.
- `fd --prune` lists matching directories and skips only their contents.
- Chrome relay download helpers now find downloads started in popups or new tabs and report what they saw on timeout instead of hanging or returning an empty list.
- Printing browser tab, frame or element handles in JavaScript eval shows a short identifier instead of listing every helper method.
- Browser calls that exceed their time budget now raise a catchable eval error identifying the call and its time limit instead of hanging the cell.
- Interrupting JavaScript eval during a host call now preserves JavaScript globals. Eval reports which call was interrupted and whether state survived. On Windows, cancelling or timing out a Python cell now interrupts it without immediately discarding the kernel and its variables ([#20716](https://github.com/can1357/oh-my-pi/issues/20716)).
- Chrome relay tabs stay attached to the session when they visit PDF viewers, browser pages or other extension pages. Errors identify the current destination, navigation helpers still work, and normal browser control resumes on a supported page.
- Reopening a named browser tab reports its current URL and title, and `browser.targets()` lists each Chrome tab only once across relays.
- `omp browser-relay install --profile <dir>` installs into the requested profile even if the extension is already installed in another profile ([#21456](https://github.com/can1357/oh-my-pi/issues/21456)).
- Nerd Font symbols are restored after startup in Tern and after the icon handshake in Glyph Protocol terminals such as Rio.
- Stale hashline edits show where anchored lines moved or changed and reject edits aimed at an old line number that now points to unrelated text ([#17874](https://github.com/can1357/oh-my-pi/issues/17874)).
- Local multilingual Whisper detects the spoken language when `stt.language` is unset instead of defaulting to English ([#17409](https://github.com/can1357/oh-my-pi/issues/17409)).
- Approving a plan with too little context to compact now runs it on the intended execution model. Manual compaction and compact-first model switching report “Nothing to compact” as a warning rather than a failure ([#21409](https://github.com/can1357/oh-my-pi/issues/21409)).
- `omp models` and `omp models find` no longer execute `!command` credentials or headers while listing models. `omp models refresh` still executes them ([#21217](https://github.com/can1357/oh-my-pi/pull/21217) by [@dev-dami](https://github.com/dev-dami)).
- Mounted tool output reaches pipes and redirects in full, and reading spilled logs preserves long single-line output without requiring `:raw` ([#21396](https://github.com/can1357/oh-my-pi/issues/21396), [#13947](https://github.com/can1357/oh-my-pi/pull/13947) by [@pedropaulovc](https://github.com/pedropaulovc)).
- Python installed through proto now works in `omp setup python --check` and Python eval ([#21364](https://github.com/can1357/oh-my-pi/issues/21364), [#21418](https://github.com/can1357/oh-my-pi/pull/21418) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- ACP prompts return a JSON-RPC error when the final provider request fails instead of reporting a successful turn ([#11644](https://github.com/can1357/oh-my-pi/issues/11644), [#21417](https://github.com/can1357/oh-my-pi/pull/21417) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- The Bash tool advertises its effective timeout ceiling so the model can request valid timeouts ([#21328](https://github.com/can1357/oh-my-pi/issues/21328), [#21381](https://github.com/can1357/oh-my-pi/pull/21381) by [@koeria](https://github.com/koeria)).
- Advisors paused by quota limits resume queued reviews without losing their conversation when credentials become available. Advisor configuration also warns about unavailable models and preserves the existing selection until you replace it ([#20551](https://github.com/can1357/oh-my-pi/issues/20551), [#21145](https://github.com/can1357/oh-my-pi/pull/21145) by [@J4ck1e2000](https://github.com/J4ck1e2000), [#21144](https://github.com/can1357/oh-my-pi/pull/21144) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- Background job notices show deadlines without implying jobs have stopped, and the transcript distinguishes failed and cancelled jobs from successful ones ([#21227](https://github.com/can1357/oh-my-pi/issues/21227), [#21250](https://github.com/can1357/oh-my-pi/pull/21250) by [@Bensonluo](https://github.com/Bensonluo), [#21357](https://github.com/can1357/oh-my-pi/issues/21357)).
- TTSR rules inspect the replacement text in batch edits, so removing blocked text no longer triggers a rule and multiline replacements are checked correctly ([#21261](https://github.com/can1357/oh-my-pi/pull/21261) by [@eggpeat](https://github.com/eggpeat)).
- Automatic context compaction respects provider retry settings and quota reset waits on the final fallback without compounding retries ([#21137](https://github.com/can1357/oh-my-pi/pull/21137) by [@Maziar123](https://github.com/Maziar123)).
- Typing in the `/marketplace` plugin picker filters the plugin list to the names you type, including plugins below the first page ([#21395](https://github.com/can1357/oh-my-pi/issues/21395), [#21494](https://github.com/can1357/oh-my-pi/pull/21494) by [@JamieJ5926](https://github.com/JamieJ5926))
- ACP keeps plan mode active if the client cannot show approval forms. When the client supports them, approval waits as long as needed without opening duplicate dialogs ([#11686](https://github.com/can1357/oh-my-pi/issues/11686), [#20424](https://github.com/can1357/oh-my-pi/pull/20424) by [@JamieJ5926](https://github.com/JamieJ5926), [#21296](https://github.com/can1357/oh-my-pi/issues/21296)).
- Hindsight no longer injects memories mid-session after a failed first-turn recall, and it retains unsaved turns when the session ends, including sessions shorter than the auto-retain interval ([#21424](https://github.com/can1357/oh-my-pi/issues/21424), [#21426](https://github.com/can1357/oh-my-pi/pull/21426) by [@pedropaulovc](https://github.com/pedropaulovc), [#21290](https://github.com/can1357/oh-my-pi/pull/21290) by [@enieuwy](https://github.com/enieuwy)).
- `wait` returns promptly when a background job finishes or the wait is cancelled, even if the background service is still connecting ([#16303](https://github.com/can1357/oh-my-pi/issues/16303)).
- ACP tool permission requests emit `tool_approval_requested` and `tool_approval_resolved` so extensions can track pending approvals ([#18637](https://github.com/can1357/oh-my-pi/issues/18637)).
- Steering a vibe worker as it yields no longer stops it, and `/pause` reports readiness when only paused workers remain ([#16490](https://github.com/can1357/oh-my-pi/issues/16490), [#17381](https://github.com/can1357/oh-my-pi/issues/17381), [#21143](https://github.com/can1357/oh-my-pi/pull/21143) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- Linux headless browsers configured to present as Windows now report x86 and Windows 11 consistently in client hints ([#15979](https://github.com/can1357/oh-my-pi/issues/15979)).
- Chromium input helpers report when a field or checkable control does not retain the requested value ([#16356](https://github.com/can1357/oh-my-pi/issues/16356), [#21141](https://github.com/can1357/oh-my-pi/pull/21141) by [@J4ck1e2000](https://github.com/J4ck1e2000)).
- `tab.run` preserves the original error if cleanup fails, stops pending navigation that would stall cleanup, and reports meaningful messages for non-`Error` failures without killing the tab worker. A custom `page.on("dialog")` listener can handle a dialog before the default handler ([#16617](https://github.com/can1357/oh-my-pi/issues/16617)).
- `find` searches a single named file in full and reports an error if it is too large to search, rather than returning misleading partial results or no matches ([#16027](https://github.com/can1357/oh-my-pi/issues/16027), [#16114](https://github.com/can1357/oh-my-pi/pull/16114) by [@yuzu-octopus](https://github.com/yuzu-octopus)).
- Prompt-cache warming no longer incurs unnecessary requests after context rewrites or after a resumed subagent finishes ([#20898](https://github.com/can1357/oh-my-pi/issues/20898), [#21385](https://github.com/can1357/oh-my-pi/issues/21385)).
- When XDG directories are enabled, configuration migration and task caching respect them, preserving completed migration reviews ([#21388](https://github.com/can1357/oh-my-pi/pull/21388) by [@Parsifa1](https://github.com/Parsifa1)).
- The first snapcompact run no longer freezes the TUI, and switching a snapcompacted session to a text-only model preserves your recent instructions ([#21366](https://github.com/can1357/oh-my-pi/issues/21366), [#8792](https://github.com/can1357/oh-my-pi/issues/8792), [#21146](https://github.com/can1357/oh-my-pi/pull/21146) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Sessions without an agent ID no longer see other agents' evicted background-job records ([#21268](https://github.com/can1357/oh-my-pi/pull/21268) by [@eggpeat](https://github.com/eggpeat)).
- Bash still refuses the broad `pkill -f .` pattern when zombie processes or empty command lines are present ([#21318](https://github.com/can1357/oh-my-pi/pull/21318) by [@sjawhar](https://github.com/sjawhar)).
- Marketplace plugins load their dependencies after install or upgrade. `omp plugin doctor` reports missing marketplace dependencies, and `--fix` installs them ([#16602](https://github.com/can1357/oh-my-pi/issues/16602), [#19977](https://github.com/can1357/oh-my-pi/pull/19977) by [@JamieJ5926](https://github.com/JamieJ5926)).
- `browser.open` tolerates slow Chromium startup and reports when Chrome exits before it can connect ([#21292](https://github.com/can1357/oh-my-pi/issues/21292)).
- Extensions that preserve the base system prompt no longer cause the first request to repeat the full tool inventory ([#21168](https://github.com/can1357/oh-my-pi/issues/21168)).
- ACP clients receive progress and results on the original `task` call when a completed background agent is messaged and starts another run ([#21169](https://github.com/can1357/oh-my-pi/issues/21169)).
- Home and End in `/resume` jump to the first and last session.
- Skill descriptions reach the system prompt in full so truncation does not remove trigger phrases ([#15598](https://github.com/can1357/oh-my-pi/issues/15598), [#21105](https://github.com/can1357/oh-my-pi/pull/21105) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Edits to files over 4 MB no longer stall on syntax analysis. The editor also accepts quoted `Replace Block` patches and handles CRLF patch payloads without writing stray carriage returns ([#21323](https://github.com/can1357/oh-my-pi/issues/21323), [#21251](https://github.com/can1357/oh-my-pi/pull/21251) by [@eggpeat](https://github.com/eggpeat)).
- Model selection hides Claude on Vertex models when the project or location needed to build their request URL is missing. Vertex Gemini models are unaffected ([#21158](https://github.com/can1357/oh-my-pi/pull/21158) by [@sjawhar](https://github.com/sjawhar)).
- `/restart` and OSC 7577 session restore preserve the active working directory instead of reusing a stale startup path ([#21257](https://github.com/can1357/oh-my-pi/pull/21257) by [@eggpeat](https://github.com/eggpeat)).
- With `images.describeForTextModels` enabled, new prompt images are described in the current turn instead of being replaced with omission placeholders ([#21280](https://github.com/can1357/oh-my-pi/issues/21280)).
- Reading an `arxiv.org/pdf/<id>` URL returns the full paper text again ([#21297](https://github.com/can1357/oh-my-pi/pull/21297) by [@Xytronix](https://github.com/Xytronix)).
- The prompt composer keeps attachment chips, borders and the status line visible when space is tight. Spellcheck and autocorrect no longer affect skill, mention or attachment chips ([#21288](https://github.com/can1357/oh-my-pi/issues/21288), [#21377](https://github.com/can1357/oh-my-pi/pull/21377) by [@aleister1102](https://github.com/aleister1102)).
- `ast_edit` calls with a JSON-encoded `paths` value no longer crash the transcript or prevent sessions from resuming ([#21343](https://github.com/can1357/oh-my-pi/issues/21343)).
- New Hindsight seed mental models get a full refresh every Sunday at 03:00 UTC to limit growth from incremental updates. This requires Hindsight 1.1 or later; existing models keep their schedules ([#21353](https://github.com/can1357/oh-my-pi/pull/21353) by [@enieuwy](https://github.com/enieuwy)).
- Clearing the artifact cache from `/debug` removes only artifact directories from sessions unused for 30 days and preserves session transcripts ([#21361](https://github.com/can1357/oh-my-pi/issues/21361)).
- Persistent headless and WebKit tabs can close when idle after you leave their session. Forks and branches retain them, and Chrome relay tabs stay open ([#21359](https://github.com/can1357/oh-my-pi/issues/21359), [#21386](https://github.com/can1357/oh-my-pi/pull/21386) by [@joesphan](https://github.com/joesphan)).
- A subagent or `/tan` clone named after a session folder entry (`local`, `mcp`, …), a Windows device name, or another agent in different letter case now gets a numbered id such as `local-2`, so a failed `/tan` start no longer deletes the session's `local://` files ([#21518](https://github.com/can1357/oh-my-pi/pull/21518) by [@sjawhar](https://github.com/sjawhar))
- Subagent ids are cleaned to letters, digits, `-` and `_` (a task named `my task` gets the id `mytask`), and a nested subagent no longer reuses the id of an earlier child of its parent ([#21518](https://github.com/can1357/oh-my-pi/pull/21518) by [@sjawhar](https://github.com/sjawhar))
- The agent no longer re-reads an image file you attached just to look at it ([#21458](https://github.com/can1357/oh-my-pi/pull/21458) by [@koeria](https://github.com/koeria))
- `models.yml` `discovery:` providers and extension providers now refetch their model list once it is 2 hours old, like built-in providers, so a model they start serving reaches new sessions and the model picker within hours instead of staying hidden for up to a day ([#21441](https://github.com/can1357/oh-my-pi/pull/21441) by [@Xytronix](https://github.com/Xytronix))
- A failure to list the processes a session's bash calls left running no longer ends the run without its `session_stop` hooks and the other end-of-run steps; the leftover reminder and session-end cleanup are skipped with a warning instead ([#21435](https://github.com/can1357/oh-my-pi/pull/21435) by [@Xytronix](https://github.com/Xytronix))
- The push-to-talk microphone glyph shows again in the prompt while recording, also with the hardware cursor (`showHardwareCursor`, the default) and in Vim normal mode, and the hardware cursor stays hidden meanwhile ([#21422](https://github.com/can1357/oh-my-pi/pull/21422) by [@kml93](https://github.com/kml93))
- The plugin settings detail shortens a marketplace plugin's install path from the OS home directory, so native Windows shows `~/.omp/...` instead of a full `C:\Users\...` path ([#21397](https://github.com/can1357/oh-my-pi/pull/21397) by [@jchanghong023](https://github.com/jchanghong023))
- Python discovery on Windows skips the Microsoft Store `python.exe`/`python3.exe` execution aliases, so venv setup no longer fails and Eval no longer selects an interpreter that opens the Store ([#21401](https://github.com/can1357/oh-my-pi/pull/21401) by [@jchanghong023](https://github.com/jchanghong023))
- On Windows, a redirected file's stream label no longer mixes `\` and `/` in its path, showing the file with the host's separators ([#21403](https://github.com/can1357/oh-my-pi/pull/21403) by [@jchanghong023](https://github.com/jchanghong023))
- `/fast` and `/ultrafast` TUI autocomplete again show whether Fast or Ultrafast is on, instead of only the static description ([#21404](https://github.com/can1357/oh-my-pi/pull/21404) by [@jchanghong023](https://github.com/jchanghong023))
- `omp mv` no longer fails on a stale or partially written session draft marker left by a crashed session, and no longer reads dead sessions' markers ([#21398](https://github.com/can1357/oh-my-pi/pull/21398) by [@jchanghong023](https://github.com/jchanghong023))
- The status line's active-time meter and spinner stop when the session reports idle, even if no `agent_end` reaches the UI, instead of counting up for the rest of the session ([#21399](https://github.com/can1357/oh-my-pi/pull/21399) by [@jchanghong023](https://github.com/jchanghong023))

## [19.4.1] - 2026-12-01

### Added

- With `task.crossInstance`, typing in a session gives the omp instances it messaged in the last 10 minutes a fresh 20-message budget, so human-in-the-loop exchanges between sessions are no longer refused. RPC-mode sessions (`--mode rpc`) now join cross-instance messaging, and RPC client prompts also refresh the budget ([#21241](https://github.com/can1357/oh-my-pi/issues/21241))
- Transcript blocks for aborted replies now flag the interruption, including Esc interrupts
- Signing in with `/login` or the setup wizard re-discovers the provider's models and selects a default model when none is set, so the status line no longer shows `no-model`
- Added `toolInterceptor.enabled` and `toolInterceptor.rules` to catch matching tool calls before approval, using regex patterns and/or `judge`-model questions, and redirect the agent with custom guidance ([#19642](https://github.com/can1357/oh-my-pi/pull/19642) by [@asuffield](https://github.com/asuffield))
- Added `hindsight.mentalModelMaxTokens` (env `HINDSIGHT_MENTAL_MODEL_MAX_TOKENS`). The built-in seed budgets went up to 4096 tokens, so mental model refreshes no longer get cut off ([#6300](https://github.com/can1357/oh-my-pi/issues/6300))
- Added the `ssh.multiplexing` setting (env `PI_SSH_MULTIPLEXING`); turning it off uses ssh_config as written, without ControlMaster options ([#17532](https://github.com/can1357/oh-my-pi/issues/17532))
- Status line: the `full` and `nerd` presets now include the `usage` segment, `showResetCredits: false` hides the saved-reset badge, and the model segment gains `showProvider`, `display` and `maxLength` options ([#9929](https://github.com/can1357/oh-my-pi/issues/9929), [#12915](https://github.com/can1357/oh-my-pi/issues/12915), [#20559](https://github.com/can1357/oh-my-pi/pull/20559) by [@Xytronix](https://github.com/Xytronix))
- GitHub tool: added `pr_update` to edit a PR's title, body, base, reviewers, assignees, labels, draft status and open/closed state. `file_read` lists directories and reads line ranges, `search_code` shows the matched line, and `pr_create` suggests the `owner:branch` form for fork branches ([#20968](https://github.com/can1357/oh-my-pi/pull/20968) by [@asuffield](https://github.com/asuffield))
- Added an opt-in `gitlab` tool (`gitlab.enabled`) for projects, files, issues, merge requests, discussions, search and CI pipelines/logs. `mr://` URLs now also support MR listings and cached overviews ([#20396](https://github.com/can1357/oh-my-pi/pull/20396) by [@asuffield](https://github.com/asuffield))
- The shell's `rg` rejects grep-style `-rn`/`-nr` with an error explaining that `-r` means `--replace`
- `edit` accepts `*** Insert Before Block:` and `*** Insert After Block:`
- Bash cards show whether a call read files, wrote them or ran an outside program, and show a diff or the new content for each changed file
- Added the `models.yml` options `compat.promptCacheSessionHeader`/`compat.sessionHeader` to set the session id header, and `compat.neutralizeDeepseekSpecialTokens`. `omp models --json` now reports compat overrides, with `extraBody` values redacted ([#20832](https://github.com/can1357/oh-my-pi/pull/20832) by [@dany-on-demand](https://github.com/dany-on-demand), [#17092](https://github.com/can1357/oh-my-pi/issues/17092))
- Added `--preset <name>` to start a session on a saved model preset ([#20306](https://github.com/can1357/oh-my-pi/pull/20306) by [@nick-maderight](https://github.com/nick-maderight))
- Credentials in `agent.db` can be encrypted with a master key stored in the OS credential vault. Fresh installs encrypt automatically when the vault can be used without a prompt. `auth.encrypt` (or `OMP_AUTH_ENCRYPT`) forces encryption on or off, and `omp auth key` prints or installs the key
- Added OSC 7577 Program Resume Protocol reporting, so supporting terminals can restore omp sessions after a crash or restart
- Added `display.toolActivity` (`detailed`, `concise`, `hidden`), which replaces `display.hideToolActivity` and migrates its saved values. `Ctrl+Shift+O` cycles through the modes ([#2785](https://github.com/can1357/oh-my-pi/issues/2785))
- Added the settings `wait.idleTimeout`, `compaction.summaryMaxTokens`, `find.timeoutMs`, `images.questionRouting: active`, `codexResets.expirySalvage` and `git.childRepoDiscovery` ([#18485](https://github.com/can1357/oh-my-pi/issues/18485), [#20029](https://github.com/can1357/oh-my-pi/issues/20029), [#18688](https://github.com/can1357/oh-my-pi/issues/18688), [#18335](https://github.com/can1357/oh-my-pi/issues/18335), [#18308](https://github.com/can1357/oh-my-pi/issues/18308), [#18232](https://github.com/can1357/oh-my-pi/issues/18232))
- Added `tui.showLinkUrl` to hide the URL shown after clickable named Markdown links ([#13162](https://github.com/can1357/oh-my-pi/pull/13162) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))
- Speech: dictation supports xAI speech-to-text models and the local `local/parakeet-tdt-0.6b-v2` model. `models.yml` speech models accept `voice` and `speechFormats`, and `speech.cloud` speaks output through cloud speech models. Codex's 17 new live voices are available in `live.voice` ([#19184](https://github.com/can1357/oh-my-pi/pull/19184) by [@Xytronix](https://github.com/Xytronix), [#19183](https://github.com/can1357/oh-my-pi/pull/19183) by [@Xytronix](https://github.com/Xytronix))
- `/fast` now switches Devin models to their fast lanes, replacing the separate Devin Fast entries; set `tier.devin: priority` to start every session in fast mode
- The glob tool header shows the globs being searched, with syntax highlighting ([#20616](https://github.com/can1357/oh-my-pi/pull/20616) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Ask forms highlight `<mark>` text in the terminal and in Tern ([#19559](https://github.com/can1357/oh-my-pi/pull/19559) by [@pavel-kalmykov](https://github.com/pavel-kalmykov))
- Added a centered `tui.titleSpinner` style and made it the default; `braille` restores the old spinner ([#20729](https://github.com/can1357/oh-my-pi/issues/20729))
- `omp gc` now includes `tool_approvals` in session statistics and purges ([#20294](https://github.com/can1357/oh-my-pi/pull/20294) by [@asuffield](https://github.com/asuffield))
- Learned skills record where they came from; review them with `/skills learned` and remove one with `/skills forget <name>`. A notice appears when auto-learn creates a skill ([#2189](https://github.com/can1357/oh-my-pi/issues/2189), [#20440](https://github.com/can1357/oh-my-pi/pull/20440) by [@BadAd84](https://github.com/BadAd84))
- Esc hides slash-command output previewed above the editor while the agent streams, without interrupting the turn ([#17954](https://github.com/can1357/oh-my-pi/issues/17954))
- The install scripts can uninstall omp (`--uninstall`/`-Uninstall`); add `--purge` to also remove `~/.omp` ([#3351](https://github.com/can1357/oh-my-pi/issues/3351))
- Added an opt-in `tui.screen: fullscreen` mode with scrollback, search (`Alt+/`), jumping between prompts, and mouse selection and copy ([#2040](https://github.com/can1357/oh-my-pi/issues/2040), [#2103](https://github.com/can1357/oh-my-pi/pull/2103) by [@shoucandanghehe](https://github.com/shoucandanghehe), [#20766](https://github.com/can1357/oh-my-pi/pull/20766) by [@camjac251](https://github.com/camjac251))
- RPC: the `logout` response includes `signOutError` when the provider could not confirm revoking the login, and a new `clear_context` command (`RpcClient.clearContext()`) is available ([#16686](https://github.com/can1357/oh-my-pi/issues/16686))
- Added the `kimi-code-global` provider (kimi.ai) for accounts outside mainland China, and relabeled `kimi-code` as "Kimi Code (China)". `KIMI_API_KEY` and `KIMI_CODE_GLOBAL_API_KEY` authenticate each provider. Quota usage accepts API keys, and web search follows your login region ([#15889](https://github.com/can1357/oh-my-pi/pull/15889) by [@z80dev](https://github.com/z80dev), [#960](https://github.com/can1357/oh-my-pi/pull/960) by [@tsubus](https://github.com/tsubus), [#12405](https://github.com/can1357/oh-my-pi/pull/12405) by [@evanmaranzano](https://github.com/evanmaranzano), [#20509](https://github.com/can1357/oh-my-pi/pull/20509) by [@digi4care](https://github.com/digi4care))
- Copilot sessions show server-reported AI credits, including subagent credits, in the footer, status line, `/session`, `/usage` and RPC stats. Billed attempts that a retry discards now count toward session usage and `omp stats` ([#20667](https://github.com/can1357/oh-my-pi/issues/20667), [#20806](https://github.com/can1357/oh-my-pi/pull/20806) by [@wapenshaw](https://github.com/wapenshaw))
- Extension API additions: `parentToolCallId`/`itemIndex` on `before_subagent_spawn`, `ctx.cancelAsyncJob(id)`, and the `agent_view_changed` event ([#19807](https://github.com/can1357/oh-my-pi/issues/19807), [#18033](https://github.com/can1357/oh-my-pi/issues/18033), [#16546](https://github.com/can1357/oh-my-pi/issues/16546))
- Added an "Insert as editable text" option to the large-paste menu ([#17037](https://github.com/can1357/oh-my-pi/issues/17037))
- `task` results include `model` and `fallback` attributes ([#16017](https://github.com/can1357/oh-my-pi/issues/16017))
- Added a terminal notification when a plan is ready for approval (controlled by `completion.notify`) ([#7724](https://github.com/can1357/oh-my-pi/issues/7724))
- MCP servers can ask you questions during tool calls, `mcp://` reads and prompt commands, shown as a form you can submit, decline or cancel ([#20270](https://github.com/can1357/oh-my-pi/pull/20270) by [@ilayu-blip](https://github.com/ilayu-blip))
- Session reports and toggles (such as `/tools`, `/context`, `/stats` and `/fast`) now run against a focused subagent instead of being refused. Sent to a headless subagent, they run against its session without using a model turn

### Changed

- The working row keeps showing the last tool's intent while the model works
- Opening a compacted session no longer shows a notice; the context gauge shows the compaction count instead
- `/move` and `/wt` interrupt a running turn instead of waiting, and tell the agent its new working directory
- Shell command previews show negation as `!` and draw `until` loops as `until`
- Tern: images the agent reads appear as cards, other files appear as chips, finished background commands show receipts with Show/Re-run, and clicking an agent opens its chat
- Pasted or dropped media shows its chip immediately with load progress instead of blocking typing
- Spotlight limits how much of long source ranges and eval output it shows, and collapses rows written by an edit
- The linux-x64 standalone binary is smaller
- Background results, notices and IRC messages that reach an idle agent within a second of each other now start a single turn
- Auto-QA reports strip personal data and secrets
- Faster rendering of grep, AST grep, LSP hover and folded shell previews; expanded grep always shows the first match ([#21200](https://github.com/can1357/oh-my-pi/pull/21200) by [@JustasMasiulis](https://github.com/JustasMasiulis), [#21199](https://github.com/can1357/oh-my-pi/pull/21199) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- `statusLine.separator` now applies to the plain bar and to `top-rule-chip` ([#19084](https://github.com/can1357/oh-my-pi/issues/19084))
- `tui.motion` `reduced`/`none` skips the setup animations and the splash screen ([#18066](https://github.com/can1357/oh-my-pi/issues/18066))
- Session titles are more reliable with small local models ([#17386](https://github.com/can1357/oh-my-pi/issues/17386))
- The "Could not restore model" warning now explains how to log in again ([#12024](https://github.com/can1357/oh-my-pi/issues/12024))
- The browser tool redacts Authorization, Cookie, Set-Cookie and Proxy-Authorization header values ([#19582](https://github.com/can1357/oh-my-pi/issues/19582), [#20427](https://github.com/can1357/oh-my-pi/pull/20427) by [@JamieJ5926](https://github.com/JamieJ5926))

### Fixed

- `read` directory listings include sockets, FIFOs and device files, and show size, type and age for recently modified entries ([#16014](https://github.com/can1357/oh-my-pi/issues/16014))
- Resuming a session that continued in another file reliably opens the newer copy
- `/extensions` selection is no longer slow ([#21289](https://github.com/can1357/oh-my-pi/issues/21289), [#21101](https://github.com/can1357/oh-my-pi/issues/21101))
- In VS Code's integrated terminal, the terminal title no longer animates, so closing another terminal works on the first click ([#21270](https://github.com/can1357/oh-my-pi/pull/21270) by [@yusufgngor](https://github.com/yusufgngor))
- Esc cancels extension dialogs opened while no turn is running ([#21272](https://github.com/can1357/oh-my-pi/issues/21272))
- An image pasted after a follow-up send no longer merges into the sent message's image chip ([#21267](https://github.com/can1357/oh-my-pi/issues/21267))
- Tool-call loop guard: repeated idle `vibe_wait` calls now trip it, and `tool_result` handlers no longer reset it ([#19938](https://github.com/can1357/oh-my-pi/pull/19938) by [@JamieJ5926](https://github.com/JamieJ5926))
- MCP fixes: resource links include their MIME type, title and description; legacy and handshake-era Streamable HTTP servers connect; results keep images and save binary/audio resources ([#16561](https://github.com/can1357/oh-my-pi/pull/16561) by [@mottopanikeiku](https://github.com/mottopanikeiku), [#21053](https://github.com/can1357/oh-my-pi/pull/21053) by [@ThaddeusJiang](https://github.com/ThaddeusJiang), [#21079](https://github.com/can1357/oh-my-pi/issues/21079), [#14598](https://github.com/can1357/oh-my-pi/issues/14598))
- Session search and `/resume` rank title matches higher and open large histories faster
- Prompts sent through ACP/RPC/SDK while the agent is busy now queue instead of failing
- The first frame of a new launch shows your configured default model and thinking level again
- Tern fixes: messages and receipts are saved where they appeared, resumed sessions keep durations, SVG figures keep their colors, config warnings appear under the composer, All agents opens on phones, and Copy message includes images
- Running `/tan` agents show their current call instead of "Thinking"
- Fixed spacing when typing punctuation after a Tab word completion
- Ask forms: long questions and wide tables wrap, IME input works, forms fit the terminal, arrow keys scroll long text, and rows pushed off screen move into scrollback ([#21231](https://github.com/can1357/oh-my-pi/issues/21231), [#21176](https://github.com/can1357/oh-my-pi/issues/21176), [#21129](https://github.com/can1357/oh-my-pi/pull/21129) by [@loishi](https://github.com/loishi), [#20920](https://github.com/can1357/oh-my-pi/pull/20920) by [@loishi](https://github.com/loishi), [#20788](https://github.com/can1357/oh-my-pi/pull/20788) by [@jaredlyon](https://github.com/jaredlyon), [#20816](https://github.com/can1357/oh-my-pi/issues/20816))
- The localhost-run image backend publishes the correct tunnel URL ([#21147](https://github.com/can1357/oh-my-pi/issues/21147))
- Key hints respect the theme's `key.*` symbol overrides ([#20926](https://github.com/can1357/oh-my-pi/issues/20926), [#21128](https://github.com/can1357/oh-my-pi/pull/21128) by [@JamieJ5926](https://github.com/JamieJ5926))
- A positive `tools.maxTimeout` now caps bash and eval calls that pass `timeout: 0` ([#21164](https://github.com/can1357/oh-my-pi/issues/21164))
- Eval commit helpers: `write()` output is credited to the agent, hooks behave as with `git commit -m`, and selective commits handle deselected edits, session env vars, bare `take(path)` and files moved with `git mv` ([#21165](https://github.com/can1357/oh-my-pi/issues/21165), [#21065](https://github.com/can1357/oh-my-pi/pull/21065) by [@Dangerboi](https://github.com/Dangerboi), [#20397](https://github.com/can1357/oh-my-pi/pull/20397) by [@alphastorm](https://github.com/alphastorm), [#20364](https://github.com/can1357/oh-my-pi/issues/20364), [#20367](https://github.com/can1357/oh-my-pi/pull/20367) by [@Eridanus117](https://github.com/Eridanus117), [#20036](https://github.com/can1357/oh-my-pi/issues/20036), [#20221](https://github.com/can1357/oh-my-pi/pull/20221) by [@JamieJ5926](https://github.com/JamieJ5926), [#20298](https://github.com/can1357/oh-my-pi/issues/20298), [#20308](https://github.com/can1357/oh-my-pi/pull/20308) by [@koeria](https://github.com/koeria))
- `issue://`/`pr://` list URLs reject unsupported query parameters and say when results were truncated ([#17536](https://github.com/can1357/oh-my-pi/issues/17536))
- On Windows, sessions started in a temp folder with an 8.3 short path no longer split across two folders ([#18305](https://github.com/can1357/oh-my-pi/issues/18305), [#21127](https://github.com/can1357/oh-my-pi/pull/21127) by [@koeria](https://github.com/koeria))
- Browser fixes: URL queries and credentials are hidden in summaries, Chrome panel and profile tab handling is corrected, named CDP opens attach only matching tabs, `frame.ariaSnapshot` respects `diff`, and cmux `requests` accepts globs ([#17724](https://github.com/can1357/oh-my-pi/issues/17724), [#20447](https://github.com/can1357/oh-my-pi/issues/20447), [#20293](https://github.com/can1357/oh-my-pi/pull/20293) by [@xiaolikt](https://github.com/xiaolikt), [#20865](https://github.com/can1357/oh-my-pi/issues/20865), [#16621](https://github.com/can1357/oh-my-pi/issues/16621), [#16622](https://github.com/can1357/oh-my-pi/issues/16622), [#21007](https://github.com/can1357/oh-my-pi/pull/21007) by [@H4vC](https://github.com/H4vC))
- Table chart fixes for column sizing, label wrapping, day-first dates, non-ASCII units and spurious comparison charts ([#16331](https://github.com/can1357/oh-my-pi/issues/16331))
- Documentation: removed the defunct `PI_TUI_TSP_RECORD` variable, corrected `browser.freezeOnTurnEnd`, and clarified that the checkpoint tool marks a conversation checkpoint, not a Git one ([#21095](https://github.com/can1357/oh-my-pi/issues/21095), [#21098](https://github.com/can1357/oh-my-pi/issues/21098), [#20230](https://github.com/can1357/oh-my-pi/issues/20230), [#20404](https://github.com/can1357/oh-my-pi/pull/20404) by [@JamieJ5926](https://github.com/JamieJ5926))
- `edit` is more robust with deletions, blank lines, multi-file parse failures, empty Replace Block bodies and slightly malformed edits, and gives clearer errors
- Bash `pgrep`/`pkill`/`pidwait` use POSIX extended regex, and `pkill` refuses overly broad signals
- `--restore` and `/restart` no longer re-run interrupted tool calls, and only restart subagents from the last run ([#16868](https://github.com/can1357/oh-my-pi/issues/16868))
- Claude `reasoning_extraction` refusals are retried for unrecognized Claude model ids, including in resumed sessions ([#21172](https://github.com/can1357/oh-my-pi/issues/21172), [#21113](https://github.com/can1357/oh-my-pi/pull/21113) by [@Mannan-Goyal](https://github.com/Mannan-Goyal))
- Long advisor reviews stay within the advisor model's context window
- Recalled memories show the part that matches the task ([#21203](https://github.com/can1357/oh-my-pi/pull/21203) by [@itskaism](https://github.com/itskaism))
- JS eval syntax errors explain backtick escaping problems ([#14275](https://github.com/can1357/oh-my-pi/issues/14275), [#21106](https://github.com/can1357/oh-my-pi/pull/21106) by [@JamieJ5926](https://github.com/JamieJ5926))
- Vibe-mode wait cards no longer cause flicker ([#21243](https://github.com/can1357/oh-my-pi/issues/21243))
- Bash cards show a hoisted `cd` again, draw scripts as the command that ran them, and cap large traces ([#19627](https://github.com/can1357/oh-my-pi/issues/19627), [#20882](https://github.com/can1357/oh-my-pi/issues/20882))
- Large sessions avoid needless temporary transcript copies ([#21102](https://github.com/can1357/oh-my-pi/pull/21102) by [@joshuaswarren](https://github.com/joshuaswarren))
- Saving settings keeps comments and formatting in `config.yml` ([#11477](https://github.com/can1357/oh-my-pi/issues/11477), [#21119](https://github.com/can1357/oh-my-pi/pull/21119) by [@XYZ1024-alt](https://github.com/XYZ1024-alt))
- Ctrl+R no longer closes dialogs shown in the composer's place ([#21072](https://github.com/can1357/oh-my-pi/pull/21072) by [@Dangerboi](https://github.com/Dangerboi))
- Bash commands no longer inherit `OSC7577_TOKEN` ([#21056](https://github.com/can1357/oh-my-pi/issues/21056))
- `--offline` reads X URLs with the active provider ([#21058](https://github.com/can1357/oh-my-pi/pull/21058) by [@Dangerboi](https://github.com/Dangerboi))
- `/rewind` opens on the cancelled prompt ([#20867](https://github.com/can1357/oh-my-pi/issues/20867))
- LSP reports server exits instead of timing out, `lsp reload` restarts TypeScript analysis, and references work across symlinked checkouts ([#19238](https://github.com/can1357/oh-my-pi/issues/19238), [#20459](https://github.com/can1357/oh-my-pi/pull/20459) by [@J4ck1e2000](https://github.com/J4ck1e2000), [#20402](https://github.com/can1357/oh-my-pi/pull/20402) by [@alphastorm](https://github.com/alphastorm))
- Isolated task merge-back no longer fails on a root runtime lock ([#12328](https://github.com/can1357/oh-my-pi/issues/12328), [#20414](https://github.com/can1357/oh-my-pi/pull/20414) by [@JamieJ5926](https://github.com/JamieJ5926))
- RPC stdin rejects commands over 64 MiB and commands that are not valid UTF-8 ([#20410](https://github.com/can1357/oh-my-pi/pull/20410) by [@JamieJ5926](https://github.com/JamieJ5926))
- Switching away from an OpenAI model after a remote compaction no longer fails on long sessions ([#20099](https://github.com/can1357/oh-my-pi/issues/20099), [#20342](https://github.com/can1357/oh-my-pi/pull/20342) by [@lemonleks](https://github.com/lemonleks))
- Fixed grep output highlighting for single-file matches and near hidden context lines ([#21090](https://github.com/can1357/oh-my-pi/pull/21090) by [@JustasMasiulis](https://github.com/JustasMasiulis))
- Prompt-cache reuse works again after rewinds, forks, `/tan` clones of vibe sessions and resumed notebook sessions ([#21110](https://github.com/can1357/oh-my-pi/issues/21110), [#16855](https://github.com/can1357/oh-my-pi/issues/16855), [#18836](https://github.com/can1357/oh-my-pi/issues/18836), [#20391](https://github.com/can1357/oh-my-pi/pull/20391) by [@JamieJ5926](https://github.com/JamieJ5926))
- The model picker chart uses the selected row's scores, `/model` fallback chains accept only chat-eligible models, and thinking chips use the symbol preset ([#20897](https://github.com/can1357/oh-my-pi/issues/20897), [#20907](https://github.com/can1357/oh-my-pi/pull/20907) by [@koeria](https://github.com/koeria), [#21016](https://github.com/can1357/oh-my-pi/issues/21016))
- Running tool cards keep updating across turns, and the working row no longer names finished tools ([#11136](https://github.com/can1357/oh-my-pi/issues/11136), [#20313](https://github.com/can1357/oh-my-pi/issues/20313))
- On Linux, prompts no longer hang when `systemd-logind` doesn't respond ([#20307](https://github.com/can1357/oh-my-pi/issues/20307))
- Extension fixes: transcript presenters receive TTSR notices and todo reminders, invalid `context` hook messages are dropped with an error, tools run inside `bash` report `parentToolCallId`, and compiled binaries can import autolearn settings ([#20994](https://github.com/can1357/oh-my-pi/issues/20994), [#20910](https://github.com/can1357/oh-my-pi/issues/20910), [#21045](https://github.com/can1357/oh-my-pi/issues/21045), [#16454](https://github.com/can1357/oh-my-pi/issues/16454))
- Codex auto-reset no longer uses another Team member's saved reset ([#20619](https://github.com/can1357/oh-my-pi/issues/20619))
- Anthropic `compaction_content_mismatch` errors end the turn instead of retrying ([#15377](https://github.com/can1357/oh-my-pi/issues/15377))
- Mouse input works in fullscreen screens when `tui.mouse` is off
- Parallel `web_search` keeps results under `site:` paths and reports engines whose results fell out of scope ([#21082](https://github.com/can1357/oh-my-pi/issues/21082))
- Reduced memory use from subagents, SSE capture, file snapshots, `fd`, service logs and the subagent tray. Service logs collapse in-place redraws, and detached service logs are capped at 25 MiB ([#21030](https://github.com/can1357/oh-my-pi/pull/21030) by [@sjawhar](https://github.com/sjawhar), [#20982](https://github.com/can1357/oh-my-pi/pull/20982) by [@sjawhar](https://github.com/sjawhar), [#20983](https://github.com/can1357/oh-my-pi/pull/20983) by [@sjawhar](https://github.com/sjawhar), [#20981](https://github.com/can1357/oh-my-pi/pull/20981) by [@sjawhar](https://github.com/sjawhar), [#21050](https://github.com/can1357/oh-my-pi/issues/21050), [#21156](https://github.com/can1357/oh-my-pi/pull/21156) by [@sjawhar](https://github.com/sjawhar), [#21152](https://github.com/can1357/oh-my-pi/pull/21152) by [@sjawhar](https://github.com/sjawhar))
- Status line presets: time segments tick, and the `pr`/`cache`/`hostname` segments update ([#20911](https://github.com/can1357/oh-my-pi/issues/20911), [#21014](https://github.com/can1357/oh-my-pi/pull/21014) by [@hyeonggyu](https://github.com/hyeonggyu))
- In-process shell utilities no longer stall other tools, and `fd | head` stops early ([#21050](https://github.com/can1357/oh-my-pi/issues/21050))
- Tool command `--help` lists array item fields, array flags take multiple values, and relative or omitted paths after `cd` are rejected ([#21045](https://github.com/can1357/oh-my-pi/issues/21045), [#20271](https://github.com/can1357/oh-my-pi/issues/20271), [#20288](https://github.com/can1357/oh-my-pi/pull/20288) by [@koeria](https://github.com/koeria))
- `/skill:<name>` CLI prompts run the skill, and the session picker previews them correctly ([#16506](https://github.com/can1357/oh-my-pi/issues/16506), [#16502](https://github.com/can1357/oh-my-pi/issues/16502))
- `/review` and diff views work with reftable repos, and cached PR/MR diffs are refreshed ([#16591](https://github.com/can1357/oh-my-pi/issues/16591), [#20905](https://github.com/can1357/oh-my-pi/pull/20905) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Ollama models without tool support use the text tool-call dialect, LiteLLM reasoning levels follow the deployment, and llama.cpp decision models are available to `judge` ([#21041](https://github.com/can1357/oh-my-pi/issues/21041), [#11353](https://github.com/can1357/oh-my-pi/issues/11353), [#20997](https://github.com/can1357/oh-my-pi/issues/20997))
- The todo reminder no longer auto-continues after a recommendation ([#17253](https://github.com/can1357/oh-my-pi/issues/17253))
- On Windows, calling task/agent tools from Python cells fails clearly instead of deadlocking ([#18644](https://github.com/can1357/oh-my-pi/issues/18644))
- Hindsight recall caps its query length, avoiding HTTP 400 errors ([#17787](https://github.com/can1357/oh-my-pi/issues/17787))
- Eval starts even when the working directory was deleted ([#16376](https://github.com/can1357/oh-my-pi/issues/16376))
- Composer predictions work on reasoning models that can't lower effort, and resumed sessions restore the last prediction ([#20992](https://github.com/can1357/oh-my-pi/pull/20992) by [@shryu1994](https://github.com/shryu1994))
- Git app diffs wrap at word boundaries ([#21020](https://github.com/can1357/oh-my-pi/pull/21020) by [@aleister1102](https://github.com/aleister1102))
- Subagent fixes: costs are counted under `--no-session`, id reuse no longer clobbers live agents, MCP tool views are correct, revived agents stay in the Agent Hub, activity status is accurate, assignments display as written, and the Tape reopens from `/hub` ([#21029](https://github.com/can1357/oh-my-pi/pull/21029) by [@sjawhar](https://github.com/sjawhar), [#21033](https://github.com/can1357/oh-my-pi/pull/21033) by [@sjawhar](https://github.com/sjawhar), [#21031](https://github.com/can1357/oh-my-pi/pull/21031) by [@sjawhar](https://github.com/sjawhar), [#21032](https://github.com/can1357/oh-my-pi/pull/21032) by [@sjawhar](https://github.com/sjawhar), [#20989](https://github.com/can1357/oh-my-pi/pull/20989) by [@sjawhar](https://github.com/sjawhar), [#20922](https://github.com/can1357/oh-my-pi/pull/20922) by [@Xytronix](https://github.com/Xytronix), [#21155](https://github.com/can1357/oh-my-pi/pull/21155) by [@sjawhar](https://github.com/sjawhar), [#21152](https://github.com/can1357/oh-my-pi/pull/21152) by [@sjawhar](https://github.com/sjawhar))
- CPU profiles cover the whole capture and show idle time
- Large outputs with many `{`/`[` lines no longer stall
- Background processes: self-detaching daemons and macOS wrapper-launched services are left alone, reminders are more accurate, and `cmd &` servers survive exit in non-interactive modes ([#20572](https://github.com/can1357/oh-my-pi/issues/20572), [#20828](https://github.com/can1357/oh-my-pi/pull/20828) by [@koeria](https://github.com/koeria))
- `@` completion lists all folder entries and no longer flashes unrelated files
- `bash` reports when `exit` or `set -e` ended a call ([#18879](https://github.com/can1357/oh-my-pi/issues/18879), [#21002](https://github.com/can1357/oh-my-pi/pull/21002) by [@Bensonluo](https://github.com/Bensonluo))
- Sessions with missing images continue with placeholders ([#20903](https://github.com/can1357/oh-my-pi/issues/20903), [#20906](https://github.com/can1357/oh-my-pi/pull/20906) by [@koeria](https://github.com/koeria))
- `!` commands that probe the terminal no longer wait about 5 seconds ([#10214](https://github.com/can1357/oh-my-pi/issues/10214), [#19946](https://github.com/can1357/oh-my-pi/pull/19946) by [@JamieJ5926](https://github.com/JamieJ5926))
- ACP turns interrupted by signals can be resumed, and signal exit codes are reported correctly ([#20446](https://github.com/can1357/oh-my-pi/pull/20446) by [@nick-maderight](https://github.com/nick-maderight), [#20400](https://github.com/can1357/oh-my-pi/pull/20400) by [@JamieJ5926](https://github.com/JamieJ5926))
- Collaboration guests keep history, and large joins no longer close the room ([#20990](https://github.com/can1357/oh-my-pi/pull/20990) by [@sjawhar](https://github.com/sjawhar), [#17286](https://github.com/can1357/oh-my-pi/issues/17286))
- Paged SQLite reads no longer stall on row counts ([#17554](https://github.com/can1357/oh-my-pi/pull/17554) by [@Bensonluo](https://github.com/Bensonluo))
- Timed-out model discovery no longer overwrites the model cache ([#20720](https://github.com/can1357/oh-my-pi/pull/20720) by [@lij113](https://github.com/lij113))
- Cursor sessions no longer compact prematurely, and they show completed tool output after interruptions ([#20510](https://github.com/can1357/oh-my-pi/issues/20510), [#20356](https://github.com/can1357/oh-my-pi/pull/20356) by [@morali](https://github.com/morali))
- Sessions saved with a web-search model restore the default chat model ([#17314](https://github.com/can1357/oh-my-pi/issues/17314), [#20383](https://github.com/can1357/oh-my-pi/pull/20383) by [@JamieJ5926](https://github.com/JamieJ5926))
- SQL/Redis sessions stay writable during rewrites and save idle recaps ([#20740](https://github.com/can1357/oh-my-pi/pull/20740) by [@sjawhar](https://github.com/sjawhar), [#20743](https://github.com/can1357/oh-my-pi/pull/20743) by [@sjawhar](https://github.com/sjawhar))
- `omp --help` works without the native addon ([#20733](https://github.com/can1357/oh-my-pi/pull/20733) by [@Quantum-Quasar](https://github.com/Quantum-Quasar))
- `/usage` shows Z.AI quotas as percentages ([#9979](https://github.com/can1357/oh-my-pi/pull/9979) by [@aleister1102](https://github.com/aleister1102))
- Fixed startup failures when several omp processes start on the same database ([#17968](https://github.com/can1357/oh-my-pi/pull/17968) by [@sjawhar](https://github.com/sjawhar))
- The TUI no longer freezes on unresponsive filesystems or while streaming large edits under TTSR
- Tall SVG figures fit on short SIXEL/iTerm2 terminals ([#20977](https://github.com/can1357/oh-my-pi/issues/20977))
- Python eval tool results can be read as attributes (e.g. `result.text`) as well as keys, and a missing field lists the available ones ([#21210](https://github.com/can1357/oh-my-pi/pull/21210) by [@aktanazat](https://github.com/aktanazat))
- A theme that fails to load now shows a warning with the reason instead of silently falling back to `dark` ([#21185](https://github.com/can1357/oh-my-pi/pull/21185) by [@ahashim](https://github.com/ahashim))
- Interactive sessions whose parent shell and terminal are gone shut down instead of lingering as orphans ([#21135](https://github.com/can1357/oh-my-pi/pull/21135) by [@itskaism](https://github.com/itskaism))
- The bash tool's `compgen -G`/`-f`/`-d` list matching paths, and `compgen -X` matches as bash does ([#21237](https://github.com/can1357/oh-my-pi/pull/21237) by [@itskaism](https://github.com/itskaism))
- `/models` explains why a role or preset name is refused, and Tern shows the naming rule beside the field ([#21226](https://github.com/can1357/oh-my-pi/pull/21226) by [@peterrauscher](https://github.com/peterrauscher))
- Mnemopi first-turn auto-recall no longer holds the first prompt while the embedder is busy; after 10 seconds it recalls by keyword instead ([#21173](https://github.com/can1357/oh-my-pi/issues/21173))
- `timeout` in the bash tool waits for commands that handle its signal, and sends `KILL` only with `-k`, as GNU `timeout` does ([#21166](https://github.com/can1357/oh-my-pi/issues/21166))

## [18.13.2] - 2026-10-27

### Added

- Extensions in the interactive TUI can read and directly switch plan, vibe, goal, and loop modes with `ctx.sessionModes` and observe changes with the `mode_changed` event, without submitting slash commands; `extensionHandlers.modeControl: false` turns off extension-driven mode changes ([#15753](https://github.com/can1357/oh-my-pi/pull/15753) by [@Shadorain](https://github.com/Shadorain))
- RPC hosts can capture draft-only speech-to-text with live previews when speech input is enabled, without submitting an agent turn; slow flushes have adjustable deadlines, and failed transcription does not block a session change after capture closes ([#17158](https://github.com/can1357/oh-my-pi/pull/17158) by [@felipe-santos-aya](https://github.com/felipe-santos-aya)).
- Added `discovery.advertisedReasoning` to let a custom provider opt out of the reasoning ladder its `/v1/models` rows advertise (default `true`); `discovery: proxy` now reads that ladder, its `none` off-switch, and an explicit `reasoning: false` instead of building every model's thinking surface from the bundled catalog reference alone ([#15255](https://github.com/can1357/oh-my-pi/issues/15255), [#17077](https://github.com/can1357/oh-my-pi/pull/17077) by [@Youwenqwq](https://github.com/Youwenqwq))
- `WATCHDOG.yml` advisor entries now accept `scope` (`main`, `subagent`, or `all`, default `all`) to attach an advisor only to the top-level session or only to advised subagents, and `includeReasoning: false` to omit primary assistant `_thinking:_` blocks from advisor review deltas ([#17058](https://github.com/can1357/oh-my-pi/pull/17058) by [@trukhinyuri](https://github.com/trukhinyuri))
- Added `session.worktreeScope` to keep the resume picker scoped to one directory ([#17061](https://github.com/can1357/oh-my-pi/pull/17061) by [@Dante-dan](https://github.com/Dante-dan)).
- LM Studio decision models can now serve the `judge` role (`modelRoles.judge: lm-studio/<model>`); they answer over LM Studio's `/v1/decisions` endpoint instead of being offered as chat models ([#17169](https://github.com/can1357/oh-my-pi/pull/17169) by [@richiestanaway](https://github.com/richiestanaway))
- Extensions' `getAllTools()` now reports `mcpServerName`, `mcpToolName` and `mcpReadOnlyHint` for MCP-backed tools, so an extension can tell read-only connector tools from ones that change things ([#17120](https://github.com/can1357/oh-my-pi/pull/17120) by [@cfpperche](https://github.com/cfpperche))
- RPC: `navigate_tree` (move the leaf in the same session file, optionally summarizing the abandoned branch), `abort_branch_summary` and `set_label`, with matching `RpcClient` methods ([#17138](https://github.com/can1357/oh-my-pi/pull/17138) by [@andrebrait](https://github.com/andrebrait))
- RPC: delta `message_update` frames (`messageUpdates: "delta"`) now carry the block on start/end events and the message on a restart, so a client can rebuild the streaming message from deltas alone ([#17137](https://github.com/can1357/oh-my-pi/pull/17137) by [@andrebrait](https://github.com/andrebrait))
- `ctx.ui.input` now accepts `{ secret: true }` to mask typed characters as bullets in the TUI, forward an optional `secret` host hint on RPC `extension_ui_request` frames, and refuse plaintext form elicitation in ACP mode ([#17080](https://github.com/can1357/oh-my-pi/pull/17080) by [@GTanger](https://github.com/GTanger))
- Added opt-in `gc.autoCompress` (default off): interactive launches start a detached, low-priority `omp gc --compress --apply` at most once a day, so idle sessions are stored compressed without running the command; volumes where compression does not shrink a probe file (e.g. macOS 27) are skipped, and the latest run's output or skip reason is in `gc-auto-compress.log` in the agent dir ([#17189](https://github.com/can1357/oh-my-pi/pull/17189) by [@wolfiesch](https://github.com/wolfiesch))
- Added `withFatLto` to the Nix package: `omp.override { withFatLto = false; }` links `pi-natives` with thin LTO for faster builds ([#13752](https://github.com/can1357/oh-my-pi/pull/13752) by [@n3oney](https://github.com/n3oney))

### Changed

- Bundled `scout` subagents now include `ast_grep` in their default tool list, matching the agent prompt's AST-search directive; `scout` stays read-only, so `lsp` (which can rename and apply code actions) is not added ([#17151](https://github.com/can1357/oh-my-pi/pull/17151) by [@sinhduc01](https://github.com/sinhduc01))
- Clearing a draft now brings back the idle recap and idle compaction it held off, a subagent view you return to gets the recap it still owed, and prompts, turn-starting messages and IRC wakes that arrive during idle compaction wait for it to finish; SDK owners can opt a session in with `AgentSession.enableIdleMaintenance({ isBlocked, scheduledTurn, onRecap })` and `refreshIdleMaintenance()` ([#17136](https://github.com/can1357/oh-my-pi/pull/17136) by [@andrebrait](https://github.com/andrebrait))
- TTSR interrupts include a bounded excerpt of the text that matched the rule, quoted as untrusted data with harness tags escaped; excerpts are retained once per stream, preserved alongside AST matches, and omitted for zero-width matches ([#17099](https://github.com/can1357/oh-my-pi/pull/17099) by [@shgew](https://github.com/shgew))
- Sessions that load several provider-registering extensions into a shared model registry (subagents, `/tan`, SDK hosts) start faster: the model catalog is rebuilt once instead of once per extension ([#17088](https://github.com/can1357/oh-my-pi/pull/17088) by [@Delije4](https://github.com/Delije4))
- Qwen 3.8 models (for example `Qwen3.8-Flash-Next` served locally) now get the `replace` edit tool instead of hashline, like Kimi, DeepSeek and GLM 5.3 Flash; an explicit `edit.mode`, `edit.modelVariants`, `PI_EDIT_VARIANT` or `PI_STRICT_EDIT_MODE` still wins ([#17096](https://github.com/can1357/oh-my-pi/pull/17096) by [@ianderse](https://github.com/ianderse))
- ACP clients now receive each tool's name on `tool_call`, so tools without a specific ACP kind (`task`, `wait`, `ask`, …) show their own name instead of a generic "tool" label ([#17162](https://github.com/can1357/oh-my-pi/pull/17162) by [@epk](https://github.com/epk))
- `/context` now opens an interactive, read-only viewer of the active prompt, tools, messages, and thinking with estimated token usage and per-tool output, instead of the static usage report ([#16160](https://github.com/can1357/oh-my-pi/pull/16160) by [@C-W-Z](https://github.com/C-W-Z)).
- Nix builds cache Rust dependencies and the native addon in separate derivations, so Rust edits no longer recompile every dependency and TypeScript edits reuse the addon ([#13752](https://github.com/can1357/oh-my-pi/pull/13752) by [@n3oney](https://github.com/n3oney))

### Fixed

- Fixed `ask` questions being unanswerable while the prompt held a draft: Up/Down now hand the keyboard to the question (typing still goes to the draft until then), and the untouched draft is back in the prompt once the question is answered or cancelled ([#17215](https://github.com/can1357/oh-my-pi/pull/17215) by [@H4vC](https://github.com/H4vC))
- Fixed the Agent Hub becoming unreachable after the last subagent finished: the people icon now stays (muted) while the session has subagents to inspect, and `/subagents` opens the hub as an alias of `/hub` ([#17215](https://github.com/can1357/oh-my-pi/pull/17215) by [@H4vC](https://github.com/H4vC))
- Fixed `/goal pause` leaving the `goal` tool active; pausing now restores the toolset from before the goal started ([#15753](https://github.com/can1357/oh-my-pi/pull/15753) by [@Shadorain](https://github.com/Shadorain))
- Fixed `/live` flipping between `listening` and `speaking` at every pause in the assistant's speech; `speaking` now holds through short pauses ([#17114](https://github.com/can1357/oh-my-pi/issues/17114))
- Fixed the `workflowz` notice showing Python call forms in JS-only sessions and describing keep-alive workers when `eval.workpool.freshAgents` is on ([#17152](https://github.com/can1357/oh-my-pi/pull/17152) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed the first request after midnight or a working-directory change rewriting the conversation's first message, which broke OpenAI response chaining and the provider prompt cache, when an extension `context` handler or secret obfuscation was active, when an extension inserted its own message afresh on every request (superpowers' bootstrap), or when requests from one or more advisors ran in between; the new date or directory is now appended after the earlier turns, and is repeated when a side question (`/btw`) or a branch left out the turn that carried it ([#17117](https://github.com/can1357/oh-my-pi/pull/17117) by [@sjawhar](https://github.com/sjawhar))
- Fixed `:auto` on a retry fallback entry being ignored: a fixed-effort session now switches to auto thinking on that fallback instead of inheriting the failing turn's effort, and advisor fallbacks keep following the primary's effort without enabling unverified thinking ([#17100](https://github.com/can1357/oh-my-pi/pull/17100) by [@shgew](https://github.com/shgew))
- Fixed `ssh://` home-relative paths resolving against literal `/~` instead of the remote account's home ([#17182](https://github.com/can1357/oh-my-pi/pull/17182) by [@alphastorm](https://github.com/alphastorm))
- Fixed searches of `ssh://` directories failing with unsupported directory scans ([#17182](https://github.com/can1357/oh-my-pi/pull/17182) by [@alphastorm](https://github.com/alphastorm))
- Fixed clone-first worktrees carrying source-bound Python environments and CMake build trees, including self-ignored and nested directories ([#17181](https://github.com/can1357/oh-my-pi/pull/17181) by [@alphastorm](https://github.com/alphastorm))
- Fixed clean cloned worktrees carrying files ignored only by the source checkout, while retaining caches ignored by the target ([#17181](https://github.com/can1357/oh-my-pi/pull/17181) by [@alphastorm](https://github.com/alphastorm))
- Fixed glob patterns ending in `/` returning no directories or including matching files; directory-only constraints now work across local, URL, and multi-root searches ([#17180](https://github.com/can1357/oh-my-pi/pull/17180) by [@alphastorm](https://github.com/alphastorm))
- Fixed recursive `skill://` glob and find discovery skipping contained linked directories; linked resources keep their skill URLs and directory cycles terminate ([#17180](https://github.com/can1357/oh-my-pi/pull/17180) by [@alphastorm](https://github.com/alphastorm))
- Fixed find treating nonempty linked files as empty and dropping them before judgment ([#17180](https://github.com/can1357/oh-my-pi/pull/17180) by [@alphastorm](https://github.com/alphastorm))
- Fixed JSON selectors failing on BOM-prefixed input, backup and extensionless files, and modifier-only queries ([#17179](https://github.com/can1357/oh-my-pi/pull/17179) by [@alphastorm](https://github.com/alphastorm))
- Fixed JSON selectors on `ssh://` text files while preserving pagination and the remote read limit ([#17179](https://github.com/can1357/oh-my-pi/pull/17179) by [@alphastorm](https://github.com/alphastorm))
- Fixed `tool.apply_patch(...)` being rejected as an unknown tool in JavaScript eval when apply-patch editing is enabled ([#17178](https://github.com/can1357/oh-my-pi/pull/17178) by [@alphastorm](https://github.com/alphastorm))
- Fixed eval silently changing supplied cell deadlines without showing the requested and effective timeouts ([#17178](https://github.com/can1357/oh-my-pi/pull/17178) by [@alphastorm](https://github.com/alphastorm))
- Fixed unavailable Python remaining in eval's advertised languages and corrected its interpreter setup guidance ([#17178](https://github.com/can1357/oh-my-pi/pull/17178) by [@alphastorm](https://github.com/alphastorm))
- Fixed PDF archive members returning a binary-entry banner instead of converted text, with PDF selectors and page-image reads now supported ([#17175](https://github.com/can1357/oh-my-pi/pull/17175) by [@alphastorm](https://github.com/alphastorm))
- Fixed `github` `run_watch` labeling unavailable or partial failed-job logs as full logs, and included bounded fetch-failure reasons ([#17173](https://github.com/can1357/oh-my-pi/pull/17173) by [@alphastorm](https://github.com/alphastorm))
- Fixed `github` `pr_create` echoing large PR bodies in creation summaries and `xd://github` result details ([#17173](https://github.com/can1357/oh-my-pi/pull/17173) by [@alphastorm](https://github.com/alphastorm))
- Fixed raw URL reads prepending transport headers and normalizing response whitespace; raw URL bodies, ranges, and artifacts now share source-body coordinates ([#17171](https://github.com/can1357/oh-my-pi/pull/17171) by [@alphastorm](https://github.com/alphastorm))
- Fixed raw ranged reads adding elision rows, continuation notices for satisfied ranges, and conflict instructions to selected source text ([#17171](https://github.com/can1357/oh-my-pi/pull/17171) by [@alphastorm](https://github.com/alphastorm))
- Fixed `read` replacing a valid HTML page with a stale or missing guessed `.md` page; alternate representations now report their actual source URL ([#16834](https://github.com/can1357/oh-my-pi/issues/16834))
- Fixed implicit interactive `autoResume` failing every launch when a saved model cannot be restored and model fallback is disabled: startup now warns and opens a fresh session without carrying over the old history or cache identity, while preserving the original `--max-time` deadline. Saved-model diagnostics in the warning are sanitized and length-limited before display. Explicit resume and headless model-restoration restrictions remain unchanged ([#17163](https://github.com/can1357/oh-my-pi/pull/17163) by [@SAKANA-MOONLIGHT](https://github.com/SAKANA-MOONLIGHT)).
- Fixed `proc://<id>/mode` reporting a known in-process job or agent as a missing service, and clarified that stdin and lifetime modes are services-only ([#17170](https://github.com/can1357/oh-my-pi/pull/17170) by [@alphastorm](https://github.com/alphastorm))
- Fixed Rex and other OSC 7501 terminals losing the `working` or `blocked` indicator when omp redraws a user message during a run ([#17145](https://github.com/can1357/oh-my-pi/issues/17145))
- Fixed hintless Google HTTP 429 model-capacity responses using the 45–75s model-capacity backoff instead of the short generic retry delay ([#17127](https://github.com/can1357/oh-my-pi/pull/17127) by [@GTanger](https://github.com/GTanger))
- Fixed `skill://` reads, `/skill:` commands (terminal, ACP and RPC) and subagent autoload skills serving a plugin's old version, or failing with `File not found`, in a running session after `omp plugin upgrade` installed a new version; the session now rediscovers its skills and uses the upgraded files, whether or not the old version's directory was deleted ([#17027](https://github.com/can1357/oh-my-pi/pull/17027) by [@sjawhar](https://github.com/sjawhar))
- Fixed Esc on a busy session (and RPC `abort_and_restore_queue`) silently discarding queued messages from extensions and agents, such as `pi.sendMessage` steer/follow-up cards and agent-attributed prompts; they now appear in the transcript without restarting the run and reach the model with your next prompt ([#17161](https://github.com/can1357/oh-my-pi/pull/17161) by [@sjawhar](https://github.com/sjawhar))
- Fixed a failed delivery of messages typed during compaction discarding other queued messages, such as an extension's prompt; only the messages that delivery queued are taken back, and messages anything else queued before, during or after it stay queued ([#17161](https://github.com/can1357/oh-my-pi/pull/17161) by [@sjawhar](https://github.com/sjawhar))
- Fixed a failed delivery of messages typed during compaction sending the first of them twice: once now and again with the retried batch ([#17161](https://github.com/can1357/oh-my-pi/pull/17161) by [@sjawhar](https://github.com/sjawhar))
- Fixed `--resume <file|id>`, `--continue`, `SessionManager.continueRecent()`, the resume pickers and RPC `open_session` reviving an old copy of a conversation that had continued in a new file because omp could not keep writing the original (another omp process held it, or the file changed under it); resume now opens the copy with the newest turn, unless the original has turns of its own that copy lacks (for `--resume`, the pickers, and `--continue` or auto-resume of the terminal's last session), and says which file it picked; `--continue` and auto-resume without a record of the terminal's last session, and RPC `open_session`, take the copy with the newest turn among all linked copies, whichever one was written last. Copies saved before this fix are not linked and still resume as before ([#17159](https://github.com/can1357/oh-my-pi/pull/17159) by [@sjawhar](https://github.com/sjawhar))
- Fixed a `retry.fallbackChains` entry naming another Claude model being skipped while the latest Claude turn carries signed thinking: the chain now moves to that entry when the failure is on another model, is not retried (an account-policy denial, a non-retryable error, or a wait past `retry.maxDelayMs`), or has spent its retries ([#17115](https://github.com/can1357/oh-my-pi/pull/17115) by [@sjawhar](https://github.com/sjawhar))
- Anthropic composer predictions now cache the persisted conversation prefix; `/btw` follow-ups reuse stable topic history without caching regenerated image descriptions ([#17186](https://github.com/can1357/oh-my-pi/issues/17186))
- Fixed `wait` returning a skipped-tool error for background completions, peer messages, or parent steering queued before execution ([#17174](https://github.com/can1357/oh-my-pi/pull/17174) by [@alphastorm](https://github.com/alphastorm))
- Session-stop extensions now pass all continuation messages to the agent instead of silently discarding every message after the first; blocking decisions still take priority ([#17129](https://github.com/can1357/oh-my-pi/pull/17129) by [@aktanazat](https://github.com/aktanazat))
- Fixed the crash and SIGTERM recovery hint offering `omp --resume <id>` for a session that was never saved to disk, which `--resume` cannot load; such a session now prints no resume command ([#17119](https://github.com/can1357/oh-my-pi/pull/17119) by [@sjawhar](https://github.com/sjawhar))
- Fixed Ctrl+V over SSH pasting the server's clipboard when the client terminal forwards the key instead of pasting (e.g. Tern on Windows into a macOS host); omp now leaves the remote clipboard alone and points you to your terminal's paste shortcut ([#17149](https://github.com/can1357/oh-my-pi/pull/17149) by [@H4vC](https://github.com/H4vC))
- Fixed `apply_patch` committing unmatched old/context text or dropping numeric prefixes; matching now uses complete lines without changing other edit modes' fuzzy behavior ([#17184](https://github.com/can1357/oh-my-pi/pull/17184) by [@alphastorm](https://github.com/alphastorm))
- Fixed context-free `apply_patch` line deletions leaving blank rows, including first, last and only lines ([#17184](https://github.com/can1357/oh-my-pi/pull/17184) by [@alphastorm](https://github.com/alphastorm))
- Fixed `apply_patch` rejecting move-only updates and move-then-add envelopes; moves preserve source bytes and permissions and later sections see the ordered file state ([#17184](https://github.com/can1357/oh-my-pi/pull/17184) by [@alphastorm](https://github.com/alphastorm))
- Fixed `omp plugin` commands applying changes under `--dry-run`: `upgrade` and `omp update --plugins --check` now preview, and actions without a preview reject the flag ([#17104](https://github.com/can1357/oh-my-pi/pull/17104) by [@sjawhar](https://github.com/sjawhar))
- Turning off `async.widgets` mid-session now stops spec requests for already-shown job widgets and aborts any request in flight ([#17090](https://github.com/can1357/oh-my-pi/pull/17090) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed `learn` not hot-registering a newly minted or updated managed skill in the active session (`session.skills`, `skill://`, and the system prompt), and fixed `composeRecallQuery` dropping prior user turns when an earlier turn repeated the latest prompt ([#17113](https://github.com/can1357/oh-my-pi/pull/17113) by [@GTanger](https://github.com/GTanger))
- Fixed `@path` file mentions skipping `.pdf`, `.docx`, `.xlsx`, `.pptx`, and `.epub` files as binary instead of converting them to Markdown with `markit` like CLI `@file` arguments and `read` ([#17193](https://github.com/can1357/oh-my-pi/pull/17193) by [@GTanger](https://github.com/GTanger))
- Fixed an automatic retry fallback (a hop down `retry.fallbackChains` or the Fireworks Fast degrade) re-rendering the system prompt for the new model, which made Anthropic write the whole cached conversation again on each hop; a hop now keeps the Model line and Delegation wording, and rebuilds only when the new model needs a different edit mode, tool-description handling, or tool set ([#17014](https://github.com/can1357/oh-my-pi/pull/17014) by [@sjawhar](https://github.com/sjawhar))
- Fixed a live subagent's system prompt re-rendering its peer list, with each peer's current activity, on every rebuild, which made Anthropic write the whole cached conversation again; the list now updates only when a rebuild changes the rest of the prompt, and `history://` lists the current peers ([#17014](https://github.com/can1357/oh-my-pi/pull/17014) by [@sjawhar](https://github.com/sjawhar))
- SQLite row selectors now avoid shadowed ROWID aliases so reads, updates, and deletes target the intended single row. ([#16998](https://github.com/can1357/oh-my-pi/issues/16998), [#17001](https://github.com/can1357/oh-my-pi/pull/17001) by [@ai-yang](https://github.com/ai-yang))
- Fixed composer predictions offering notes relayed in from other agents or sessions (for example an orchestrator's pasted status note) as the user's next message; predictions now cover only what the person at the keyboard would type ([#17185](https://github.com/can1357/oh-my-pi/pull/17185) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed image descriptions using the first vision model in catalog order (such as `claude-fable-5`) when no vision model is configured; they now use the least expensive priced vision-capable model ([#17148](https://github.com/can1357/oh-my-pi/issues/17148), [#17196](https://github.com/can1357/oh-my-pi/pull/17196) by [@gcp](https://github.com/gcp))
- Fixed `wait` results and background job deliveries naming a finished subagent only by a job id that differs from its agent id (e.g. `Foo-2` for a messaged agent's new turn), where `agent://Foo-2` and `history://Foo-2` are not found; they now name `history://Foo`, plus `agent://Foo` when that turn published its output ([#17112](https://github.com/can1357/oh-my-pi/pull/17112) by [@sjawhar](https://github.com/sjawhar))
- Fixed `RpcClient.promptAndWait()` hanging until its timeout when the agent process exits or the client stops after the prompt was acknowledged; it now rejects right away ([#17135](https://github.com/can1357/oh-my-pi/pull/17135) by [@andrebrait](https://github.com/andrebrait))
- Fixed reading versioned Read the Docs pages serving the development branch's source file instead of the requested version's content when the page's Edit link targets another branch ([#17091](https://github.com/can1357/oh-my-pi/pull/17091) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed RPC startup hanging when an extension opens a dialog during `session_start`: the client can now answer it, and other commands still wait for startup to finish, in order ([#17139](https://github.com/can1357/oh-my-pi/pull/17139) by [@andrebrait](https://github.com/andrebrait))
- Fixed extension tools disappearing once the startup plan mode (`plan.defaultOnStartup`) was paused or its plan approved: tools of extensions that load after startup now stay, while built-ins that plan mode registered, such as its `write` transport, still go ([#17085](https://github.com/can1357/oh-my-pi/pull/17085) by [@appboypov](https://github.com/appboypov))
- Fixed a batch `task` call silently ignoring a `model` (or `sourceSession`) on a non-`seance` item while the `seance` agent is hidden, so the child ran on its own model; the call is now refused with the same error as a single-agent call ([#17107](https://github.com/can1357/oh-my-pi/pull/17107) by [@sjawhar](https://github.com/sjawhar))
- Fixed an edit under an older `[path#TAG]` header, after another edit had changed the file, applying to lines that read never displayed, including a line it had cut at the column cap; such an edit now shows the anchored lines first, as it does under the file's current tag ([#16208](https://github.com/can1357/oh-my-pi/issues/16208), [#17033](https://github.com/can1357/oh-my-pi/pull/17033) by [@sjawhar](https://github.com/sjawhar))
- Fixed `omp gc --compress` (and the `gc.autoCompress` background run) taking minutes on large session histories ([#17195](https://github.com/can1357/oh-my-pi/pull/17195) by [@H4vC](https://github.com/H4vC))
- Fixed `omp gc --compress --apply` spending time on every idle session where the filesystem does not actually compress files (e.g. macOS 27); it now reports `compress skipped: <reason>`, and `gc.autoCompress` no longer slows interactive startup with that check ([#17195](https://github.com/can1357/oh-my-pi/pull/17195) by [@H4vC](https://github.com/H4vC))

## [18.13.1] - 2026-10-27

### Added

- Added `tools.restrictedFolders`: every action on a listed folder (the folder and everything below it) asks for an explicit Approve/Deny in every approval mode, `yolo` included, and no remembered grant, session approval, or ACP "Always allow" covers it; recursive searches rooted above a restricted folder ask too, commands are matched by the directory they run in, and a `deny` policy still denies ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- `/pause` shows draining turns and running jobs across the main agent's subagent tree, without waiting on finished turns, safely parked agents, or suspended advisor reviews ([#17073](https://github.com/can1357/oh-my-pi/pull/17073) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).

### Changed

- Reduced redraws during background subagent progress while keeping elapsed previews and native checklists current ([#17131](https://github.com/can1357/oh-my-pi/pull/17131) by [@iliaal](https://github.com/iliaal), based on [#16647](https://github.com/can1357/oh-my-pi/pull/16647) by [@Komzpa](https://github.com/Komzpa)).
- Restoring a session with many subagents refreshes the running-subagent badge and lists once per burst instead of once per agent ([#16642](https://github.com/can1357/oh-my-pi/pull/16642) by [@Komzpa](https://github.com/Komzpa))
- `ask` answers now name the option a note is on (`m: [X, Y] (note on Y: …)`, `User added note on Y: …`) ([#17126](https://github.com/can1357/oh-my-pi/pull/17126) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed advisors dropping their review and showing a rate-limit error when the provider returns a timed 429 such as Codex's `turn_rate_limit_exceeded`; the advisor now waits out the Retry-After (within `retry.maxDelayMs`) and retries like the main agent ([#17087](https://github.com/can1357/oh-my-pi/pull/17087) by [@H4vC](https://github.com/H4vC))
- Fixed a hashline `PUT` being refused with "would hold one more copy of line N … than the range did" when its body restates the line next to the range, fills the range, and adds a new line equal to that neighbour (a second `@property` or `#[test]`, or a `break;` above a new `case`); it applies again, dropping only the restated line ([#17028](https://github.com/can1357/oh-my-pi/pull/17028))
- Fixed task subagents receiving `AGENTS.md` files, including the user-level `~/.omp/agent/AGENTS.md`, when the session has additional workspace roots (`--add-dir`, `/add-dir`, `workspace.additionalDirectories`)
- Fixed an `ask` note added right after picking an answer landing on the next question's answer, in Tern and the TUI; Note now goes to the answer just picked until the next question gets other input ([#17126](https://github.com/can1357/oh-my-pi/pull/17126) by [@H4vC](https://github.com/H4vC))

## [18.13.0] - 2026-10-26

### Breaking Changes

- `snapshotJobs` no longer accepts `includeResults`, and `buildJobResult` accepts only the `"wait"` and `"cancel"` ops; the `"jobs"` op has had no caller since `wait` and `proc://` replaced the `hub` tool ([#16763](https://github.com/can1357/oh-my-pi/pull/16763) by [@will-bogusz](https://github.com/will-bogusz))
- `snapshotJobs` no longer accepts `includeResults`, and `buildJobResult` accepts only the `"wait"` and `"cancel"` ops; the `"jobs"` op has had no caller since `wait` and `proc://` replaced the `hub` tool ([#16763](https://github.com/can1357/oh-my-pi/pull/16763) by [@will-bogusz](https://github.com/will-bogusz))

### Added

- Added `omp -p --wait-async` (setting `async.printWake`): print mode waits for the background jobs it started and wakes the same session with each result before exiting, instead of cancelling them ([#10363](https://github.com/can1357/oh-my-pi/issues/10363), [#16690](https://github.com/can1357/oh-my-pi/pull/16690) by [@trukhinyuri](https://github.com/trukhinyuri))
- File slash commands with `side: true` frontmatter (including Codex and OpenCode command directories) run as `/btw` side questions in the TUI, with or without arguments: they answer off the transcript and never steer a running turn. The panel and `/btw` history title them by the typed command (`/sitrep`); the title is kept in an `entry-<id>.title` sidecar so older builds can still read the history. Other modes expand them as ordinary prompts ([#16815](https://github.com/can1357/oh-my-pi/pull/16815) by [@wolfiesch](https://github.com/wolfiesch))
- Added `compat.requiresThinkingPresence` to `models.yml` overrides, so a gateway model group whose strict member validates thinking replay can pad a turn a lax member answered without reasoning ([#16739](https://github.com/can1357/oh-my-pi/pull/16739) by [@lz37](https://github.com/lz37))
- Anthropic web search and Files API uploads follow `PI_ANTHROPIC_API_VERSION=2026-10-21`; web search omits `temperature` under that version ([#16706](https://github.com/can1357/oh-my-pi/pull/16706) by [@H4vC](https://github.com/H4vC))
- llama.cpp auto-discovery now also finds local servers on llama-server's new default port 9931 when nothing answers on 8080 ([#16675](https://github.com/can1357/oh-my-pi/pull/16675) by [@bartbroere](https://github.com/bartbroere))
- `/local` (or `Alt+G`, remappable as `app.local.open`) opens a picker of the session's `local://` files and edits the chosen one in place in `$VISUAL`/`$EDITOR`; `/local <name>` opens a file directly with name completion ([#16873](https://github.com/can1357/oh-my-pi/pull/16873) by [@Shadorain](https://github.com/Shadorain))
- Added `--no-context-files` to start a session without `AGENTS.md`, `CLAUDE.md` or other context files, including those of `--add-dir` roots and in subagents ([#16768](https://github.com/can1357/oh-my-pi/pull/16768) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- Clarified how RPC and RPC-UI clients discover and invoke mounted MCP tools through `xd://` devices rather than relying on `dumpTools` ([#16864](https://github.com/can1357/oh-my-pi/pull/16864) by [@michaeltrefry](https://github.com/michaeltrefry))
- The note `read` adds to a PDF whose pages have no extractable text (a scan) now points at the `:page<N>.png` selector, which returns the page as an image, instead of the browser prelude ([#16585](https://github.com/can1357/oh-my-pi/pull/16585) by [@will-bogusz](https://github.com/will-bogusz))
- `read doc.pdf:page<N>.png` renders the page in a square 874x874 tab instead of the default landscape one, so a letter page comes back at 668x865 instead of 441x568 and a landscape page at 864x669 instead of 736x567 ([#16585](https://github.com/can1357/oh-my-pi/pull/16585) by [@will-bogusz](https://github.com/will-bogusz))
- Added `--warn-cost` and `--max-cost` (`session.warnCost` / `session.maxCost`): omp warns once at the first spend and stops sending model requests at the second, subagents included; capped print runs exit 3 ([#7802](https://github.com/can1357/oh-my-pi/issues/7802); first written by [@zhang17-24](https://github.com/zhang17-24)) ([#16803](https://github.com/can1357/oh-my-pi/pull/16803) by [@will-bogusz](https://github.com/will-bogusz))
- `/session` (and RPC `get_session_stats`, as `editRejections`) lists your failed edits by why they were refused (unseen lines, stale tag, parse error, …), and each failed edit records that reason as `details.errorKind` in the session file ([#16608](https://github.com/can1357/oh-my-pi/pull/16608) by [@will-bogusz](https://github.com/will-bogusz))
- Added exclusions to `grep`: a `path` entry starting with `!` leaves matching files and folders out of the search (`src;!*.test.ts`, `!vendor;!gen`), where before it was taken as a path and found nothing ([#16920](https://github.com/can1357/oh-my-pi/pull/16920) by [@will-bogusz](https://github.com/will-bogusz))
- `wait` and `read proc://` now show a running subagent's run time, request count, cost, context fill and stage, so a subagent that is looping is visible without opening its transcript ([#16863](https://github.com/can1357/oh-my-pi/pull/16863) by [@KimToehler](https://github.com/KimToehler))
- Google Antigravity web search sends the same transport headers as the official client (`Accept-Encoding: gzip`, no explicit `Accept`) ([#17012](https://github.com/can1357/oh-my-pi/pull/17012) by [@apoc](https://github.com/apoc))
- A subagent's result up to 11,500 characters now reaches its parent whole, instead of as a 5,000-character preview the parent had to re-read through `agent://<id>` or act on without its ending ([#16599](https://github.com/can1357/oh-my-pi/pull/16599) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a subagent's final report or `yield` reaching its parent and `agent://` as its short reply to a peer message or `agent://all` broadcast (the parent's included) that arrived as it finished; such messages now get a turn of their own after the result, and a peer that wrote directly still receives the reply ([#16583](https://github.com/can1357/oh-my-pi/pull/16583) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the built-in `ts-set-map` rule stalling tool-call streaming on a long single-line `Set` value (5 s at 20,000 characters) and firing when the literal array only feeds a computed argument such as `new Set(["a", "b"].map(normalize))`; `ts-import-type` no longer fires on `import("x").then` written with a non-breaking space or line separator before the call ([#16556](https://github.com/can1357/oh-my-pi/pull/16556) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a subagent woken after it was parked losing the tools an extension registers at its first prompt (such as HexRays `ida-mcp`'s `ida_*` tools), which also made its first request after waking miss the prompt cache; extensions see the revive as a `before_agent_start` with the new `reason: "revive"` ([#16597](https://github.com/can1357/oh-my-pi/pull/16597) by [@will-bogusz](https://github.com/will-bogusz))
- `read` shows HEIC, HEIF and AVIF photos (such as iPhone pictures) as images instead of refusing them as binary, decoding them with ffmpeg 8.1 or newer; text-only models get their metadata, and without such an ffmpeg the error says how to convert the file ([#16612](https://github.com/can1357/oh-my-pi/pull/16612) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` of web pages with tables, code or pricing lists (API references, specs, pricing pages) returning a shorter trafilatura or Jina rendering that leaves out much of the page, and noting the page "appears to require JavaScript or is mostly navigation" ([#16596](https://github.com/can1357/oh-my-pi/pull/16596) by [@will-bogusz](https://github.com/will-bogusz))
- `omp usage --json` now includes each policy-routed account's priority, reserve and routing state (`eligible`, `inside-reserve`, `exhausted` or `unknown`) as a `policy` object, matching the policy line in the text view ([#16581](https://github.com/can1357/oh-my-pi/pull/16581) by [@will-bogusz](https://github.com/will-bogusz))
- Added prompt-cache warming for Factory Droid's Claude models: replays follow the 5m entry, or the 1h entry once a response reports writing one ([#16296](https://github.com/can1357/oh-my-pi/pull/16296) by [@will-bogusz](https://github.com/will-bogusz))
- `generate_image` can now run Factory Droid's image models (GPT Image 2.5, GPT Image 2.5 Flare, Gemini 3 Pro Image) when one is chosen for the `image` role ([#16316](https://github.com/can1357/oh-my-pi/pull/16316) by [@will-bogusz](https://github.com/will-bogusz))
- On macOS, asking the agent to open a file, folder or URL, or to show a file in Finder, now takes one `computer.apps.open(path, { app?, reveal? })` call instead of a dozen steps driving Finder by hand ([#16403](https://github.com/can1357/oh-my-pi/pull/16403) by [@will-bogusz](https://github.com/will-bogusz))
- Added in-place updates of the browser relay's Chrome extension after an omp upgrade: an older extension loaded from `~/.omp/browser-relay/extension` is rewritten and reloads itself once no omp session is using the relay ([#15105](https://github.com/can1357/oh-my-pi/pull/15105) by [@will-bogusz](https://github.com/will-bogusz))
- Added a note to relay `browser.open` results when the Chrome extension was installed by an older omp, naming `omp browser-relay install` and a reload ([#15105](https://github.com/can1357/oh-my-pi/pull/15105) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed images attached with an `@path` file mention reaching a text-only model as `[image omitted: …]` with `images.describeForTextModels` enabled; they now get the `vision` role description like pasted images ([#16853](https://github.com/can1357/oh-my-pi/issues/16853))
- Fixed `browser.open({ ignore_https_errors: true })` still failing with certificate errors such as `net::ERR_CERT_AUTHORITY_INVALID` on the shared Chromium and on `app.cdp_url` browsers; the override now lasts until the tab is closed ([#16930](https://github.com/can1357/oh-my-pi/issues/16930))
- `ignore_https_errors` through the Chrome relay now fails up front, explaining that Chrome's extension debugger API cannot ignore certificate errors and pointing to `app.relay: false`, instead of failing with `Security.setIgnoreCertificateErrors wasn't found` ([#16930](https://github.com/can1357/oh-my-pi/issues/16930))
- Fixed a parent follow-up consumed while a kept-alive subagent resumes from queued steering or an async completion leaving `agent://` on the previous result instead of delivering the fresh answer ([#16746](https://github.com/can1357/oh-my-pi/issues/16746))
- Fixed a long streamed answer ending the collab room for every guest with "collab send backlog exceeded its limit"; the host now sends guests only the latest state of a streaming message, and guests still speak the full answer when speech is on ([#16956](https://github.com/can1357/oh-my-pi/issues/16956))
- Fixed `read proc://<agent>` and `write proc://<agent>/kill` answering "not found" for a subagent that a message woke while its new turn runs as job `<agent>-2`; they now reach that job, and reading the agent's finished first job names the job it is running as ([#17020](https://github.com/can1357/oh-my-pi/pull/17020) by [@sjawhar](https://github.com/sjawhar))
- Fixed the agent reading a fallback engine's `web_search` results as the preferred provider's: the tool result now notes which provider answered and why the earlier ones failed ([#16948](https://github.com/can1357/oh-my-pi/pull/16948) by [@BAKocska](https://github.com/BAKocska))
- Fixed a turn that ended with background jobs still running looking stuck: the working row now says it is waiting for those jobs and names them instead of repeating the last tool call, and Esc ends the wait, so the jobs keep running and their results land in context for your next prompt instead of starting a new turn ([#17032](https://github.com/can1357/oh-my-pi/pull/17032) by [@sjawhar](https://github.com/sjawhar))
- The `power.sleepPrevention` setting now says it keeps the machine awake only while the agent is running a turn, not for as long as a session is open ([#16762](https://github.com/can1357/oh-my-pi/pull/16762) by [@will-bogusz](https://github.com/will-bogusz))
- The advisor docs now say a quota-paused advisor resumes only when its runtime is reset or rebuilt (compaction, a session switch, `/advisor`, a config reload or a restart), not after a cooldown ([#16766](https://github.com/can1357/oh-my-pi/pull/16766) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read proc://<agent>` and `write proc://<agent>/kill` answering "not found" for a subagent that a message woke while its new turn runs as job `<agent>-2`; they now reach that job, and reading the agent's finished first job names the job it is running as ([#17020](https://github.com/can1357/oh-my-pi/pull/17020) by [@sjawhar](https://github.com/sjawhar))
- Fixed the agent reading a fallback engine's `web_search` results as the preferred provider's: the tool result now notes which provider answered and why the earlier ones failed ([#16948](https://github.com/can1357/oh-my-pi/pull/16948) by [@BAKocska](https://github.com/BAKocska))
- Fixed the `computer` tool's `computer.window({ app })` failing for an app with no open window without saying what to do; the error now names the `computer.apps.open(…)` call that launches it (on macOS it also shows a window of a running app that has none), and `computer.window()` with no argument asks for a window id or filter instead of listing windows that "match undefined" ([#16912](https://github.com/can1357/oh-my-pi/pull/16912) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the `computer` tool prompt leaving `el.selectText` out of the element helpers; it now says a following `el.type` on that element replaces the selection ([#16769](https://github.com/can1357/oh-my-pi/pull/16769) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a turn that ended with background jobs still running looking stuck: the working row now says it is waiting for those jobs and names them instead of repeating the last tool call, and Esc ends the wait, so the jobs keep running and their results land in context for your next prompt instead of starting a new turn ([#17032](https://github.com/can1357/oh-my-pi/pull/17032) by [@sjawhar](https://github.com/sjawhar))

### Fixed

- Honored `display_name`, `context_window`, and `input_modalities` when a model list nests them under `metadata`, so codex-lb-style gateways surface the advertised name, window, and image input instead of the raw id and defaults. ([#17010](https://github.com/can1357/oh-my-pi/pull/17010) by [@adi-IL](https://github.com/adi-IL))
- Recovered spilled tool output in sessions without an artifacts directory: the `artifact://` link the truncation footer advertises now reads the in-memory copy instead of failing with "No session - artifacts unavailable". ([#17009](https://github.com/can1357/oh-my-pi/pull/17009) by [@adi-IL](https://github.com/adi-IL))
- Fixed the compiled `omp` binaries trusting certificates from the compromised eMudhra intermediate CAs (CVE-2026-91403) and carrying the Brotli decoder out-of-bounds write (CVE-2026-111497); release binaries now build on Bun 1.4.4 ([#16822](https://github.com/can1357/oh-my-pi/issues/16822), [#16865](https://github.com/can1357/oh-my-pi/pull/16865) by [@bse-ai](https://github.com/bse-ai))
- Fixed `computer` runs in subagents and `omp -p` stopping at their first `control.acquire`: they now keep working through background window input and report only a step that needs foreground control ([#16909](https://github.com/can1357/oh-my-pi/pull/16909) by [@will-bogusz](https://github.com/will-bogusz))
- With `bash.gitGuard` on, a repository that once finished a conflicted rebase no longer counts as mid-conflict forever, which had let `git checkout`, `switch` and `restore` through; branch switches such as `git checkout -B <branch> <commit>` stay refused during a real merge or rebase too, abbreviated options such as `git reset --ha` are refused like the full ones, and `git stash create` is allowed ([#16919](https://github.com/can1357/oh-my-pi/pull/16919) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser calls right after a click that navigates (headless, connected and relay Chrome) reaching the page being left: reads and screenshots returned the old page or failed with `Execution context was destroyed` or `Cannot find context with specified id`, and a `fill` could land on the old form; they now wait for the new page ([#16907](https://github.com/can1357/oh-my-pi/pull/16907) by [@will-bogusz](https://github.com/will-bogusz))
- LSP diagnostics now reflect external edits to already-open dependencies when checking an importer, including after Write/Edit ([#16836](https://github.com/can1357/oh-my-pi/issues/16836)).
- Fixed URL `read` line selectors using different coordinates from URL `grep` when the response includes transport headers ([#16877](https://github.com/can1357/oh-my-pi/issues/16877)).
- Fixed `write` to a SQLite row ignoring the database's declared foreign keys: orphan inserts and updates now fail, `ON DELETE RESTRICT` blocks the delete, and `ON DELETE CASCADE` removes dependent rows ([#16999](https://github.com/can1357/oh-my-pi/issues/16999))
- Fixed pasting a server URL into the `/mcp add` wizard putting it in the hidden chat draft instead of the URL field ([#16975](https://github.com/can1357/oh-my-pi/issues/16975)).
- `omp --from-claude` keeps the last real model when Claude records a synthetic API error, and does not try to restore a synthetic-only placeholder ([#16785](https://github.com/can1357/oh-my-pi/issues/16785)).
- Fixed skill-list previews of long CJK descriptions collapsing to the few characters before an early ASCII space (e.g. `用户点名…`); they now keep the full preview budget ([#17070](https://github.com/can1357/oh-my-pi/issues/17070))
- Browser clicks on a shadow-root button no longer fail with `blocked: covered by` naming the button's own slotted content; real overlays are still refused ([#16958](https://github.com/can1357/oh-my-pi/issues/16958))
- Fixed reading `.xlsx` files rewriting numeric-looking text cells: long IDs like `12345678901234567890` no longer round (and collide), and text such as `00123` keeps its leading zeros ([#16831](https://github.com/can1357/oh-my-pi/issues/16831))
- Fixed rc-file aliases for core tools (e.g. `alias ls='eza --icons'`) leaking into the bash tool; `ls`, `cat`, `grep` and the other core tools now run the real binaries ([#17067](https://github.com/can1357/oh-my-pi/issues/17067))
- Fixed a collab room staying half alive after its session moved to a new file because it was open in another omp process (or replaced/contested on disk): guests now get room-closed, the registry entry is withdrawn, and `collab.autoStart` shares the moved session ([#16935](https://github.com/can1357/oh-my-pi/issues/16935))
- Fixed skill-description compression ignoring the configured `default` model when `modelRoles.smol` is unset and sending background requests to the built-in smol chain (e.g. `claude-haiku-5-5`) instead of the model `/models` shows for SMOL ([#16970](https://github.com/can1357/oh-my-pi/issues/16970))
- Fixed `models.yml` discovery providers with an `apiKey` (and no `authHeader: true`) showing 0 models in `/models` and ctrl+p right after startup despite a cached catalog; cached models now load immediately ([#16965](https://github.com/can1357/oh-my-pi/issues/16965))
- Anthropic web search no longer sends unsupported `temperature` to Claude Haiku 5.5, avoiding HTTP 400 failures ([#16986](https://github.com/can1357/oh-my-pi/issues/16986))
- Fixed pages in the managed headless browser hitting "Maximum call stack size exceeded" in canvas `fillText` after calling `canvas.getContext("2d")` repeatedly ([#16879](https://github.com/can1357/oh-my-pi/issues/16879))
- Fixed LSP references and rename previews still listing a file that was open and then deleted (via `edit`, or outside OMP before a rename) until the language server restarted ([#16880](https://github.com/can1357/oh-my-pi/issues/16880))
- Fixed `omp plugin upgrade` failing on Windows with `EPERM: operation not permitted, symlink` when the installed plugin was replaced by `omp plugin link`; a failed upgrade now restores the link as a junction ([#16844](https://github.com/can1357/oh-my-pi/issues/16844))
- `omp plugin upgrade a@m b@m c@m` now upgrades every specified plugin instead of silently skipping targets after the first ([#16826](https://github.com/can1357/oh-my-pi/issues/16826))
- Browser `tab.fill()`/`tab.type()` (and `frame.fill()`/`frame.type()`) that time out on long text now stop typing instead of finishing it behind the rejected call, and the timeout reports how many characters were typed instead of claiming the element was hidden or covered ([#16833](https://github.com/can1357/oh-my-pi/issues/16833))
- Concurrent archive member writes now preserve both updates across sessions and directory symlinks; canceled writes waiting for the archive no longer publish later ([#17000](https://github.com/can1357/oh-my-pi/issues/17000)).
- Fixed a `tools.approval.<tool>: prompt` policy on a tool mounted as an `xd://` device asking the same approval question twice for one `write xd://<tool>` call ([#17039](https://github.com/can1357/oh-my-pi/issues/17039))
- ACP cancellation now waits through Python kernel interrupt escalation before closing a session; prompts sent after a closed session return `ResourceNotFound` so clients can offer `session/load` recovery ([#16889](https://github.com/can1357/oh-my-pi/issues/16889)).
- Google Antigravity, Google, and Google Vertex now keep append-only context by default, preserving cached prompts across long-running agent turns ([#16979](https://github.com/can1357/oh-my-pi/issues/16979)).
- Fixed LiteLLM `mode: decisions` model groups being offered as chat models instead of judge models, including for custom `discovery.type: litellm` providers ([#16939](https://github.com/can1357/oh-my-pi/issues/16939))
- ACP: `instructions` returned by MCP servers declared in `session/new` now reach the model under "## MCP Server Instructions", as they do for `.mcp.json` servers ([#16882](https://github.com/can1357/oh-my-pi/issues/16882))
- Fixed the Windows tab title (e.g. in Tern) sticking at `omp` instead of the session title after a JS eval worker or `omp browser-relay` ran in the same console; omp no longer retitles the console from child processes and reclaims the title when another process replaces it ([#16842](https://github.com/can1357/oh-my-pi/issues/16842))
- Fixed Python `eval` reporting the backend unavailable when the first `python` on PATH is broken (e.g. a mise shim with no version set) even though a working `python`/`python3` sits further down PATH; every PATH match is now probed, and the error reports bounded probe failures with home paths shortened ([#16824](https://github.com/can1357/oh-my-pi/issues/16824))
- Fixed a turn whose stream was cut after text had already rendered — a gateway substituting an in-band `error` frame for the missing terminal event — ending instead of continuing from the partial answer ([#16990](https://github.com/can1357/oh-my-pi/pull/16990) by [@Maziar123](https://github.com/Maziar123))
- Model tags in `/skill:` arguments now register `m<N>` agents and appear with the skill prompt instead of reaching the model as literal `^` selectors ([#16818](https://github.com/can1357/oh-my-pi/issues/16818))
- Fixed a user-scope `omp plugin upgrade`, `install --force`, or `uninstall` run outside a project deleting the cached plugin a project-scope install in that project still links to ([#16827](https://github.com/can1357/oh-my-pi/issues/16827))
- Fixed resuming anonymized sessions with text tool results crashing before the next model request ([#16859](https://github.com/can1357/oh-my-pi/issues/16859), [#16896](https://github.com/can1357/oh-my-pi/pull/16896) by [@tneemo](https://github.com/tneemo))
- Fixed the mid-run todo nudge going silent for the rest of a long turn after two nudges: a `todo` call now re-arms the per-turn budget instead of waiting for the next user prompt ([#16962](https://github.com/can1357/oh-my-pi/pull/16962) by [@omertahaoztop](https://github.com/omertahaoztop))
- xAI web and X searches now run Grok's hosted search instead of failing with `returned no sources` or falling back to engines that cannot read X posts ([#16947](https://github.com/can1357/oh-my-pi/pull/16947) by [@BAKocska](https://github.com/BAKocska))
- Fixed `/delete` leaving an empty zero-turn session on disk when you quit before sending a message ([#11303](https://github.com/can1357/oh-my-pi/issues/11303), [#16798](https://github.com/can1357/oh-my-pi/pull/16798) by [@NewtonChutney](https://github.com/NewtonChutney))
- Idle recap no longer runs when the prior message was not generated (a user message, or an assistant turn that produced no output). A generated assistant reply still recaps after the idle delay ([#16978](https://github.com/can1357/oh-my-pi/pull/16978) by [@atacolak](https://github.com/atacolak))
- Fixed an extension loading twice, so every handler ran twice, when the same file was reachable both through a symlink and its target, such as a link in the agent `extensions/` directory plus `--extension` with the real path; discovery now dedupes extension paths by real file ([#16788](https://github.com/can1357/oh-my-pi/pull/16788) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed the `write` refusal in read-only subagents saying filesystem writes are unavailable; it now gives the on-disk path of `local://` files, so the agent can tell its caller where its report is ([#17023](https://github.com/can1357/oh-my-pi/pull/17023) by [@sjawhar](https://github.com/sjawhar))
- Fixed `wait` saying a subagent "finished its turn without replying" (and to ask again) after that subagent's result had already arrived as a background-job result, for a follow-up that woke it or that it got while running ([#16929](https://github.com/can1357/oh-my-pi/pull/16929) by [@sjawhar](https://github.com/sjawhar))
- Fixed a Markdown link to a local path that cannot be encoded pointing at a broken target instead of staying plain text ([#16806](https://github.com/can1357/oh-my-pi/pull/16806) by [@laviRZ](https://github.com/laviRZ))
- Fixed the Agent Hub reordering its rows on every heartbeat while it loaded the session's saved subagents, so no row could be selected until the load ended: a row's place is now fixed when the hub first shows it, agents found on disk take their place in the status/recency ranking, and a scan reads a transcript again only after it changed, so reopening the hub on a session with many saved agents no longer rereads them all ([#10524](https://github.com/can1357/oh-my-pi/issues/10524), [#16952](https://github.com/can1357/oh-my-pi/pull/16952) by [@lemonleks](https://github.com/lemonleks))
- `omp usage` now shows the Codex credit spend cap for credit-billed ChatGPT Business/Enterprise seats (previously `no limits reported`), and rounds fractional credit amounts to two decimals ([#16973](https://github.com/can1357/oh-my-pi/pull/16973) by [@DusKing1](https://github.com/DusKing1))
- Fixed TTSR rule matching slowing down quadratically on long tool calls such as `bash`, `eval` or `task` arguments: their streamed JSON escapes newlines, so every delta rescanned the whole argument (a 64 KB call with 10 rules took 120 ms of matching, now 4.5 ms). A long unterminated line is now rescanned as it grows by a quarter, and the final check still scans all of it ([#14248](https://github.com/can1357/oh-my-pi/issues/14248), [#16974](https://github.com/can1357/oh-my-pi/pull/16974) by [@lavinhoque33](https://github.com/lavinhoque33))
- Fixed the `eval` tool description so JS sessions see which helpers need `await` ([#16808](https://github.com/can1357/oh-my-pi/pull/16808) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed the `eval` agent and judge docs so JS sessions see which handle, pool and batch calls need `await`, and Python sessions with JS enabled see `agent()`'s `schema_mode` keyword instead of JS's `schemaMode` ([#16810](https://github.com/can1357/oh-my-pi/pull/16810) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed a classifier refusal on an Anthropic model ending the turn with the rest of an Anthropic `retry.fallbackChains` entry untried once the conversation carried signed thinking; the refusal now moves to the next model in the chain ([#17024](https://github.com/can1357/oh-my-pi/pull/17024) by [@sjawhar](https://github.com/sjawhar))
- Fixed the bash tool blocking commands such as `echo hi; make 2>build.err`, and sending `cat > file <<'EOF'` to `read` ([#17022](https://github.com/can1357/oh-my-pi/pull/17022) by [@sjawhar](https://github.com/sjawhar))
- Empty-stop retry exhaustion now reports provider usage without claiming that output was filtered or dropped, and same-model retries of content-less `MALFORMED_RESPONSE`/`UNEXPECTED_TOOL_CALL` errors inject a corrective tool-call reminder instead of replaying the identical cached prefix ([#17063](https://github.com/can1357/oh-my-pi/pull/17063) by [@martijnberger](https://github.com/martijnberger))
- Fixed automatic compaction committing summaries that increase context and repeatedly retrying the same retained-history cut point; token counts now include trailing tool results and post-compaction rescue ([#16904](https://github.com/can1357/oh-my-pi/pull/16904) by [@eggpeat](https://github.com/eggpeat))
- Fixed `/tan` dropping the images attached to its draft: the background agent now gets them with its request and keeps them, as admitted, when compaction restores the request; they leave the composer once `/tan` starts, so the next message cannot send them again, and come back with the draft when it cannot start ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed `/btw` dropping the images attached to its question: the side request now sends them, and like `/tan` they leave the composer once it starts and come back with the draft when it cannot; BTW history keeps each question's images (`images` on the RPC BTW records), so every follow-up sends them again, and a follow-up in the BTW history also takes pasted images ([#13890](https://github.com/can1357/oh-my-pi/issues/13890), [#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- `/omfg`, `/handoff` and `/cleanse` no longer run without the images attached to their draft: they keep the draft and say they take text only ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed an image pasted while an extension input hook held a submission being dropped from the next message: once the submitted images leave the composer, the images that stay are renumbered from `#1` ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed a collab guest losing the draft of a host-only command that takes its draft out of the composer on Enter (`/plan`, `/goal`, `/tan`, `/btw` and others): the draft now comes back with its images ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed a hashline `PUT` whose body repeats the line just above or below its range (or both), and is shorter than the range, silently deleting the range's other lines or writing a neighbouring line twice in Python, TypeScript and other parsed files; it is now refused, and the "too short" refusal names the lines the body leaves out ([#17028](https://github.com/can1357/oh-my-pi/pull/17028) by [@sjawhar](https://github.com/sjawhar))
- Fixed `computer` runs in subagents and `omp -p` stopping at their first `control.acquire`: they now keep working through background window input and report only a step that needs foreground control ([#16909](https://github.com/can1357/oh-my-pi/pull/16909) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed resuming anonymized sessions with text tool results crashing before the next model request ([#16859](https://github.com/can1357/oh-my-pi/issues/16859), [#16896](https://github.com/can1357/oh-my-pi/pull/16896) by [@tneemo](https://github.com/tneemo))
- Fixed the mid-run todo nudge going silent for the rest of a long turn after two nudges: a `todo` call now re-arms the per-turn budget instead of waiting for the next user prompt ([#16962](https://github.com/can1357/oh-my-pi/pull/16962) by [@omertahaoztop](https://github.com/omertahaoztop))
- xAI web and X searches now run Grok's hosted search instead of failing with `returned no sources` or falling back to engines that cannot read X posts ([#16947](https://github.com/can1357/oh-my-pi/pull/16947) by [@BAKocska](https://github.com/BAKocska))
- Fixed `/delete` leaving an empty zero-turn session on disk when you quit before sending a message ([#11303](https://github.com/can1357/oh-my-pi/issues/11303), [#16798](https://github.com/can1357/oh-my-pi/pull/16798) by [@NewtonChutney](https://github.com/NewtonChutney))
- Idle recap no longer runs when the prior message was not generated (a user message, or an assistant turn that produced no output). A generated assistant reply still recaps after the idle delay ([#16978](https://github.com/can1357/oh-my-pi/pull/16978) by [@atacolak](https://github.com/atacolak))
- Fixed an extension loading twice, so every handler ran twice, when the same file was reachable both through a symlink and its target, such as a link in the agent `extensions/` directory plus `--extension` with the real path; discovery now dedupes extension paths by real file ([#16788](https://github.com/can1357/oh-my-pi/pull/16788) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed the `write` refusal in read-only subagents saying filesystem writes are unavailable; it now gives the on-disk path of `local://` files, so the agent can tell its caller where its report is ([#17023](https://github.com/can1357/oh-my-pi/pull/17023) by [@sjawhar](https://github.com/sjawhar))
- Fixed `wait` saying a subagent "finished its turn without replying" (and to ask again) after that subagent's result had already arrived as a background-job result, for a follow-up that woke it or that it got while running ([#16929](https://github.com/can1357/oh-my-pi/pull/16929) by [@sjawhar](https://github.com/sjawhar))
- Fixed a Markdown link to a local path that cannot be encoded pointing at a broken target instead of staying plain text ([#16806](https://github.com/can1357/oh-my-pi/pull/16806) by [@laviRZ](https://github.com/laviRZ))
- Fixed the Agent Hub reordering its rows on every heartbeat while it loaded the session's saved subagents, so no row could be selected until the load ended: a row's place is now fixed when the hub first shows it, agents found on disk take their place in the status/recency ranking, and a scan reads a transcript again only after it changed, so reopening the hub on a session with many saved agents no longer rereads them all ([#10524](https://github.com/can1357/oh-my-pi/issues/10524), [#16952](https://github.com/can1357/oh-my-pi/pull/16952) by [@lemonleks](https://github.com/lemonleks))
- `omp usage` now shows the Codex credit spend cap for credit-billed ChatGPT Business/Enterprise seats (previously `no limits reported`), and rounds fractional credit amounts to two decimals ([#16973](https://github.com/can1357/oh-my-pi/pull/16973) by [@DusKing1](https://github.com/DusKing1))
- Fixed browser calls right after a click that navigates (headless, connected and relay Chrome) reaching the page being left: reads and screenshots returned the old page or failed with `Execution context was destroyed` or `Cannot find context with specified id`, and a `fill` could land on the old form; they now wait for the new page ([#16907](https://github.com/can1357/oh-my-pi/pull/16907) by [@will-bogusz](https://github.com/will-bogusz))
- With `bash.gitGuard` on, a repository that once finished a conflicted rebase no longer counts as mid-conflict forever, which had let `git checkout`, `switch` and `restore` through; branch switches such as `git checkout -B <branch> <commit>` stay refused during a real merge or rebase too, abbreviated options such as `git reset --ha` are refused like the full ones, and `git stash create` is allowed ([#16919](https://github.com/can1357/oh-my-pi/pull/16919) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the compiled `omp` binaries trusting certificates from the compromised eMudhra intermediate CAs (CVE-2026-91403) and carrying the Brotli decoder out-of-bounds write (CVE-2026-111497); release binaries now build on Bun 1.4.4 ([#16822](https://github.com/can1357/oh-my-pi/issues/16822), [#16865](https://github.com/can1357/oh-my-pi/pull/16865) by [@bse-ai](https://github.com/bse-ai))
- Fixed TTSR rule matching slowing down quadratically on long tool calls such as `bash`, `eval` or `task` arguments: their streamed JSON escapes newlines, so every delta rescanned the whole argument (a 64 KB call with 10 rules took 120 ms of matching, now 4.5 ms). A long unterminated line is now rescanned as it grows by a quarter, and the final check still scans all of it ([#14248](https://github.com/can1357/oh-my-pi/issues/14248), [#16974](https://github.com/can1357/oh-my-pi/pull/16974) by [@lavinhoque33](https://github.com/lavinhoque33))
- Fixed the `eval` tool description so JS sessions see which helpers need `await` ([#16808](https://github.com/can1357/oh-my-pi/pull/16808) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed the `eval` agent and judge docs so JS sessions see which handle, pool and batch calls need `await`, and Python sessions with JS enabled see `agent()`'s `schema_mode` keyword instead of JS's `schemaMode` ([#16810](https://github.com/can1357/oh-my-pi/pull/16810) by [@bigHippoZz](https://github.com/bigHippoZz))
- Fixed a classifier refusal on an Anthropic model ending the turn with the rest of an Anthropic `retry.fallbackChains` entry untried once the conversation carried signed thinking; the refusal now moves to the next model in the chain ([#17024](https://github.com/can1357/oh-my-pi/pull/17024) by [@sjawhar](https://github.com/sjawhar))
- Fixed the bash tool blocking commands such as `echo hi; make 2>build.err`, and sending `cat > file <<'EOF'` to `read` ([#17022](https://github.com/can1357/oh-my-pi/pull/17022) by [@sjawhar](https://github.com/sjawhar))
- Empty-stop retry exhaustion now reports provider usage without claiming that output was filtered or dropped, and same-model retries of content-less `MALFORMED_RESPONSE`/`UNEXPECTED_TOOL_CALL` errors inject a corrective tool-call reminder instead of replaying the identical cached prefix ([#17063](https://github.com/can1357/oh-my-pi/pull/17063) by [@martijnberger](https://github.com/martijnberger))
- Fixed automatic compaction committing summaries that increase context and repeatedly retrying the same retained-history cut point; token counts now include trailing tool results and post-compaction rescue ([#16904](https://github.com/can1357/oh-my-pi/pull/16904) by [@eggpeat](https://github.com/eggpeat))
- Fixed `/tan` dropping the images attached to its draft: the background agent now gets them with its request and keeps them, as admitted, when compaction restores the request; they leave the composer once `/tan` starts, so the next message cannot send them again, and come back with the draft when it cannot start ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed `/btw` dropping the images attached to its question: the side request now sends them, and like `/tan` they leave the composer once it starts and come back with the draft when it cannot; BTW history keeps each question's images (`images` on the RPC BTW records), so every follow-up sends them again, and a follow-up in the BTW history also takes pasted images ([#13890](https://github.com/can1357/oh-my-pi/issues/13890), [#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- `/omfg`, `/handoff` and `/cleanse` no longer run without the images attached to their draft: they keep the draft and say they take text only ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed an image pasted while an extension input hook held a submission being dropped from the next message: once the submitted images leave the composer, the images that stay are renumbered from `#1` ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed a collab guest losing the draft of a host-only command that takes its draft out of the composer on Enter (`/plan`, `/goal`, `/tan`, `/btw` and others): the draft now comes back with its images ([#16805](https://github.com/can1357/oh-my-pi/pull/16805) by [@lemonleks](https://github.com/lemonleks))
- Fixed a hashline `PUT` whose body repeats the line just above or below its range (or both), and is shorter than the range, silently deleting the range's other lines or writing a neighbouring line twice in Python, TypeScript and other parsed files; it is now refused, and the "too short" refusal names the lines the body leaves out ([#17028](https://github.com/can1357/oh-my-pi/pull/17028) by [@sjawhar](https://github.com/sjawhar))
- Fixed `omp gc --compress` exiting with "the event loop drained while it was still pending" on Bun 1.3.14 when a session artifact is pretty-printed JSON larger than 1 MiB, and session header probes (gc, session move and transfer) reading whole artifacts on Windows ([#15745](https://github.com/can1357/oh-my-pi/issues/15745), [#16754](https://github.com/can1357/oh-my-pi/pull/16754) by [@wolfiesch](https://github.com/wolfiesch))
- `/resume` into another session now cancels the previous session's background jobs, as `/new` does, instead of delivering their results into the resumed session and starting a turn there ([#16760](https://github.com/can1357/oh-my-pi/pull/16760) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the models config migration writing `models.yml` readable by other users on the machine, and dropping every custom provider when the write was interrupted; the migrated file is now published atomically with owner-only permissions ([#16654](https://github.com/can1357/oh-my-pi/pull/16654) by [@adi-IL](https://github.com/adi-IL))
- Fixed `/memory clear` in one project deleting the memory state of every other project that shares the same agent directory ([#16657](https://github.com/can1357/oh-my-pi/pull/16657) by [@adi-IL](https://github.com/adi-IL))
- Fixed the classic `/usage` report averaging distinct quota buckets that share a label and window (Google Antigravity's Gemini and Gemini 4 Argon weeklies) into one "50% free" row that hid the drained bucket; groups now split by quota identity while shared buckets still merge ([#16790](https://github.com/can1357/oh-my-pi/issues/16790))
- Fixed `read` of a web page failing with HTTP 403 or 429 when the site serves the page to another user agent, as SEC EDGAR filings, Ars Technica, AP News and Yahoo Finance do: a refused request now retries with the next user agent whatever its error page says ([#16593](https://github.com/can1357/oh-my-pi/pull/16593) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `grep` trimming a file to its first 20 matches in a multi-file search (200 in a single file) without telling the agent; the result now names the trimmed files and how to see the rest, and no longer reports the file total as `N+` when every file was searched ([#16594](https://github.com/can1357/oh-my-pi/pull/16594) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed isolated task capture failing with `patch does not apply: <path> does not exist` when the worker's commits leave untracked baseline files of the parent checkout untouched: the baseline work-in-progress is replayed before the worker's delta and rewound afterwards ([#16648](https://github.com/can1357/oh-my-pi/pull/16648) by [@Komzpa](https://github.com/Komzpa))
- Fixed a project-wide LSP rename corrupting files that were edited outside OMP while open: the rename now syncs every open document (not just the requested file) before the workspace edit is computed, so the server's ranges match the current disk text instead of writing the identifier into blank lines ([#15772](https://github.com/can1357/oh-my-pi/issues/15772), [#16649](https://github.com/can1357/oh-my-pi/pull/16649) by [@holny](https://github.com/holny))
- Fixed local memory stage-1 extraction sending prior assistant reasoning to Claude, causing `reasoning_extraction` refusals and lost memories ([#16679](https://github.com/can1357/oh-my-pi/issues/16679)).
- Fixed each `rewind` report being sent to the model twice (as a `Branch-return summary` and as the `Checkpoint called and rewound` report); it now appears once per checkpoint/rewind cycle, while the transcript still shows the branch summary ([#16702](https://github.com/can1357/oh-my-pi/issues/16702))
- Browser relay opens fail immediately with Chrome's reason (e.g. `Host access is restricted by policy.` on Chromium 155+ with an extension debugger policy) instead of timing out, and close the tab Chrome refused ([#16748](https://github.com/can1357/oh-my-pi/issues/16748))
- Collab guests can answer a pending question after the host reconnects to the relay without duplicated answer controls ([#16682](https://github.com/can1357/oh-my-pi/pull/16682) by [@DAnaeto](https://github.com/DAnaeto))
- Fixed `dd … of=/dev/null` (and other write-only sinks such as `/dev/stdout` and `/dev/fd/1`) triggering the unoverridable critical-command approval prompt; `dd` to real devices like `/dev/sda` still prompts ([#16714](https://github.com/can1357/oh-my-pi/issues/16714))
- Fixed Word and EPUB `read`s, site-specific web scrapers (Stack Overflow, MDN, GitLab, …) and the browser's readable page extraction writing identifiers as `snake\_case` or `DOCX\_NEEDLE\_1` (filtered plain text dropped the underscores): underscores inside words now stay literal ([#16607](https://github.com/can1357/oh-my-pi/pull/16607) by [@will-bogusz](https://github.com/will-bogusz))
- Tagging a model with `^` in a message sent while the agent is working no longer splits it in two: the model learns the new `m<N>` agent and reads your message in the same turn, instead of replying to the announcement alone first ([#16614](https://github.com/can1357/oh-my-pi/pull/16614) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed subagent model resolution skipping an authenticated later entry of the configured model list: when the first resolved model has no credentials, the remaining entries are tried in order before the parent session's model. ([#16640](https://github.com/can1357/oh-my-pi/pull/16640) by [@Komzpa](https://github.com/Komzpa))
- Fixed background job widgets rejecting percentage progress with `meter.total: 100 appears nowhere in the job or its output`; a meter may now use a total of 100 when every value feeding it was printed as a percentage ([#16885](https://github.com/can1357/oh-my-pi/pull/16885) by [@alphastorm](https://github.com/alphastorm))
- Fixed `openai-models-list` discovery leaving models that advertise their own reasoning levels (`supported_reasoning_levels` and `default_reasoning_level`, top-level or under `metadata` as codex-lb sends them) non-reasoning when the id is absent from the bundled catalog, so requests never carried `reasoning_effort` ([#16650](https://github.com/can1357/oh-my-pi/pull/16650) by [@Komzpa](https://github.com/Komzpa))
- Fixed marketplace auto-update leaving cloned checkouts behind after startup errors; abandoned clones are removed on a later refresh ([#16693](https://github.com/can1357/oh-my-pi/issues/16693))
- Fixed an extension's idle `pi.sendMessage({ display: true }, { deliverAs: "nextTurn", triggerTurn: false })` clearing and replaying the whole transcript, which froze input for longer as the session grew; the message is now appended to the existing transcript ([#16744](https://github.com/can1357/oh-my-pi/pull/16744) by [@OriginalByteMe](https://github.com/OriginalByteMe))
- Fixed `app.target` rejecting CDP page ids, including fresh `about:blank` pages, and added ids to unmatched-target listings ([#16619](https://github.com/can1357/oh-my-pi/issues/16619))
- Fixed reading `proc://<id>/kill` or `proc://<id>/mode` answering only "writable only", so agents often moved on with the job still running; the error now names the `write` call that cancels the job or sets the mode, with the real id ([#16580](https://github.com/can1357/oh-my-pi/pull/16580) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `history://<id>` failing with "has no transcript: session is gone" for a worker that is still running but has not created its session or transcript file yet; it now answers "No transcript has been written yet". ([#16645](https://github.com/can1357/oh-my-pi/pull/16645) by [@Komzpa](https://github.com/Komzpa))
- Fixed the `eval` tool telling sessions with only the Python runtime to call `tool.<name>(args)` without `await`, which returns a coroutine and never runs the tool ([#16578](https://github.com/can1357/oh-my-pi/pull/16578) by [@will-bogusz](https://github.com/will-bogusz))
- Task subagents on models that opt into shared prompt caching now share one cache key with their same-type siblings, even when the parent runs another model or the child switches models later; `/compact` and auto-compaction use that key against the model the compaction request actually sends, and keep the session's own id when no key applies ([#16988](https://github.com/can1357/oh-my-pi/pull/16988) by [@rafalopilowski1](https://github.com/rafalopilowski1))
- Fixed `omp auth-broker serve` token refreshes that hang continuing past the refresh deadline and keeping other refreshes of that credential waiting: the deadline now cancels the token request ([#16291](https://github.com/can1357/oh-my-pi/pull/16291) by [@will-bogusz](https://github.com/will-bogusz))
- The advisor docs now say a quota-paused advisor resumes only when its runtime is reset or rebuilt (compaction, a session switch, `/advisor`, a config reload or a restart), not after a cooldown ([#16766](https://github.com/can1357/oh-my-pi/pull/16766) by [@will-bogusz](https://github.com/will-bogusz))
- The `power.sleepPrevention` setting now says it keeps the machine awake only while the agent is running a turn, not for as long as a session is open ([#16762](https://github.com/can1357/oh-my-pi/pull/16762) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the `computer` tool's `computer.window({ app })` failing for an app with no open window without saying what to do; the error now names the `computer.apps.open(…)` call that launches it (on macOS it also shows a window of a running app that has none), and `computer.window()` with no argument asks for a window id or filter instead of listing windows that "match undefined" ([#16912](https://github.com/can1357/oh-my-pi/pull/16912) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read doc.pdf:page<N>.png` returning the PDF viewer's empty grey frame instead of the page on about half of reads ([#16585](https://github.com/can1357/oh-my-pi/pull/16585) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the `computer` tool prompt leaving `el.selectText` out of the element helpers; it now says a following `el.type` on that element replaces the selection ([#16769](https://github.com/can1357/oh-my-pi/pull/16769) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed language servers keeping every file omp ever opened loaded for the whole session; files unused for 5 minutes are now closed when omp opens another, so the server can free that memory ([#15418](https://github.com/can1357/oh-my-pi/pull/15418) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `write` turning a CRLF file into LF and dropping its UTF-8 BOM when it replaces the file; it now keeps both, as `edit` does ([#16575](https://github.com/can1357/oh-my-pi/pull/16575) by [@will-bogusz](https://github.com/will-bogusz))

## [18.12.6] - 2026-10-21

### Added

- Added the `_session/steering` ACP extension (advertised as `_meta.steering.supported`), so clients such as agent-shell can steer a running turn; a steer sent while a permission dialog is open cancels that dialog, and `_meta.steering.queue: "followUp"` queues a follow-up instead ([#15885](https://github.com/can1357/oh-my-pi/pull/15885) by [@marcintustin](https://github.com/marcintustin))
- `/mcp reauth <name>` now works over ACP, RPC, and print mode (`omp -p '/mcp reauth <name>'`): it opens the browser, prints the authorization URL, reconnects the server in the running session, and print mode exits 1 when reauthorization fails ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))

### Changed

- ACP `session/cancel` now also cancels prompts that are queued or still dispatching, and stops autonomous runs, instead of being ignored when no client turn is streaming ([#15885](https://github.com/can1357/oh-my-pi/pull/15885) by [@marcintustin](https://github.com/marcintustin))
- Idle compaction no longer runs on logged-in OpenAI Codex accounts, whose prompt cache never expires; compacting while idle only threw away a warm cache
- ACP sessions no longer fail to start when a client-declared MCP server cannot connect; the failure is reported in the session, and an HTTP/SSE server can be repaired with `/mcp reauth` ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))
- `/mcp reauth`, `/mcp test`, and `/mcp unauth` now pick the project entry when a server is defined in both project and user config, and skip project config when `mcp.enableProjectConfig` is off ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))
- `/mcp reauth` removes the server's stale `Authorization` header from its config when it writes the new OAuth binding ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))
- `omp -p '/compact'`, `/handoff`, and `/retry` given as CLI arguments now run the command instead of sending the text to the model, and exit 1 when the command fails; slash text arriving on stdin or from `@file` is still sent to the model ([#16387](https://github.com/can1357/oh-my-pi/pull/16387) by [@marcintustin](https://github.com/marcintustin))
- Interactive startup no longer waits for extensions that register only tools, commands, flags, renderers, or event hooks (for example MCP bridge plugins): they load once the composer accepts input, and your first message waits for them instead. An extension is deferred only after one launch has confirmed it registers no providers, shortcuts, composer shapes, or file fallbacks. Launches that resume a session, pass `--tools`, or pass flags omp does not recognize still load every extension first ([#16684](https://github.com/can1357/oh-my-pi/pull/16684) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed subagents whose role has an explicitly empty fallback chain falling back through the `default` chain when the default role uses the same model, including after a retry fallback, prewalk or context promotion briefly switched models or the subagent was revived ([#16548](https://github.com/can1357/oh-my-pi/pull/16548) by [@eggpeat](https://github.com/eggpeat))
- Fixed `/usage` and `omp usage --json` listing identity-less OAuth accounts such as Devin as missing usage beside their working reports ([#16549](https://github.com/can1357/oh-my-pi/pull/16549) by [@eggpeat](https://github.com/eggpeat))
- Fixed releasing or reaping a browser tab returning while Chromium still listed the page; the close now waits until Chromium reports the tab destroyed ([#16680](https://github.com/can1357/oh-my-pi/pull/16680) by [@H4vC](https://github.com/H4vC))
- Fixed the advisor prompt forbidding all repeated advice, including real escalations: advisors may now re-raise a prior nit or concern as a blocker once new evidence makes it one ([#13887](https://github.com/can1357/oh-my-pi/issues/13887), [#16484](https://github.com/can1357/oh-my-pi/pull/16484) by [@pjh890321](https://github.com/pjh890321))
- Fixed Esc no longer interrupting in the TUI after a second MCP OAuth login replaced an unfinished first one ([#16046](https://github.com/can1357/oh-my-pi/pull/16046) by [@marcintustin](https://github.com/marcintustin))

## [18.12.5] - 2026-10-21

### Added

- `providers.cacheRetention: long` now keeps OpenAI GPT-5.6+ prompt caches for 12 hours (Responses API; cache writes cost 2.5× input instead of 1.25×)

### Fixed

- Fixed subagents spawning at a caller-supplied `effort` (e.g. `hi` → `max`) while `task.enableEffort` is off; the field is now ignored and the agent's configured thinking level (including `:auto`) applies ([#16402](https://github.com/can1357/oh-my-pi/issues/16402))
- Fixed `omp update --check` failing against JFrog Artifactory registries that add empty `dist-tags` to a tagged manifest; the update check now uses the registry's curated latest version ([#16375](https://github.com/can1357/oh-my-pi/issues/16375))
- Fixed `<path>:conflicts` on a file past the 10 MiB scan cap reporting no conflicts with no hint: it now names the line the scan stopped at and the ranged `read` that registers the blocks after it ([#16269](https://github.com/can1357/oh-my-pi/pull/16269))
- Fixed the `ts-set-map` rule stalling tool-call streaming for seconds on a long single-line `Map` literal, and missing `Map` entries written `["key", value] as const` ([#16242](https://github.com/can1357/oh-my-pi/pull/16242))
- Fixed the `ts-import-type` rule missing inline type imports whose member name is non-ASCII, such as `import("./units").温度` ([#16242](https://github.com/can1357/oh-my-pi/pull/16242))

## [18.12.4] - 2026-10-20

### Added

- `bash` tool commands now see `PI_SESSION_ID` and `PI_SESSION_FILE`, so a script can find the running session's ID and transcript path ([#16442](https://github.com/can1357/oh-my-pi/pull/16442) by [@johnrichardrinehart](https://github.com/johnrichardrinehart) and [@will-bogusz](https://github.com/will-bogusz))
- Added GitLab merge request support to `/review` and `/annotate code-review`: pass an MR URL, pick one mentioned in the conversation, or choose "Review a specific PR/MR" in a GitLab checkout to list open MRs (requires `glab`); large MRs link per-file diffs through the new `mr://<host>/<group>/<project>/<iid>/diff` URLs ([#16361](https://github.com/can1357/oh-my-pi/pull/16361) by [@Shadorain](https://github.com/Shadorain))
- Added MCP tool progress: `tools/call` requests ask the server for `notifications/progress` when the progress can be shown, and updates appear in the running tool card and as an in-place `mcp_progress` status line in Eval cells, including after auto-backgrounding; request deadlines and Eval timeouts are unchanged ([#16431](https://github.com/can1357/oh-my-pi/pull/16431) by [@alphastorm](https://github.com/alphastorm))
- Added image attachments to single and batch eval `judge()`/`judge_batch()` calls (local paths or embedded images); image judgments skip candidates without image support and fail explicitly instead of dropping images ([#15471](https://github.com/can1357/oh-my-pi/pull/15471) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Added a job tree to `/jobs`, `/jobs full` and the jobs pill's sheet, in the terminal UI and over ACP: subagents' background jobs now appear nested under the task that runs them, with the busiest branches listed first; only your own jobs offer Cancel ([#15854](https://github.com/can1357/oh-my-pi/pull/15854) by [@H4vC](https://github.com/H4vC))
- Added `ctx.ui.getEditorComponent()` so extensions can wrap the active custom editor factory instead of replacing it ([#8655](https://github.com/can1357/oh-my-pi/pull/8655) by [@jovi-tsx](https://github.com/jovi-tsx))
- `omp auth-gateway serve` and `check` can be limited to the providers and API keys the account-pool file allows, using `"*": false` and `"apiKeys": false` ([#14235](https://github.com/can1357/oh-my-pi/pull/14235) by [@will-bogusz](https://github.com/will-bogusz))
- `omp usage` shows an account's `reclaimAbovePct` next to its priority and reserve ([#14237](https://github.com/can1357/oh-my-pi/pull/14237) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- An agent that messages another agent can now `wait` for the reply instead of erroring; the wait ends early, without an error, once the agent asked finishes its turn without replying or is itself waiting on the caller's result ([#16445](https://github.com/can1357/oh-my-pi/pull/16445) by [@will-bogusz](https://github.com/will-bogusz))
- Built-in style rule reminders no longer tell the model a user-defined rule matched and it MUST comply; they ask it to check its code against the rule and its exceptions, so models rewrite code a built-in rule allows less often ([#16420](https://github.com/can1357/oh-my-pi/pull/16420) by [@will-bogusz](https://github.com/will-bogusz))
- `read` of a SQLite `?q=SELECT …` query now accepts `&limit=` and `&offset=` and pages the query's rows, as table reads and JSON `?q=` reads already do, instead of rejecting the read ([#16444](https://github.com/can1357/oh-my-pi/pull/16444) by [@will-bogusz](https://github.com/will-bogusz))
- Agents using the `browser` tool are steered to wait for the text, URL or element they need after a click or navigation instead of sleeping a fixed time, which can finish steps sooner on pages that load content after a variable delay ([#16404](https://github.com/can1357/oh-my-pi/pull/16404) by [@will-bogusz](https://github.com/will-bogusz))
- The pinned Subagents list shows how many agents are running and the agent hub key, and previews an agent's assignment at full width instead of the first 40 characters of its prompt template ([#16486](https://github.com/can1357/oh-my-pi/pull/16486) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed auto-QA reports whose tool is a URI (`xd://tui: …`) being filed under the wrong tool name; a one-line report without `: ` after its tool name is now refused with the format hint ([#16278](https://github.com/can1357/oh-my-pi/pull/16278) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed agents guessing `conflict://<N>` ids for merge conflicts a ranged `read` didn't show: the warning and the not-found error now point to `<path>:conflicts` to register them ([#16269](https://github.com/can1357/oh-my-pi/pull/16269) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed agents opening your own Chrome through the relay (with `browser.relay` on) when they asked the `browser` tool for Chromium with `app.tern: false`; the tool now points them to `app.relay: false` ([#16294](https://github.com/can1357/oh-my-pi/pull/16294) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `%pip install` in Python eval failing with "No module named pip" when the kernel's interpreter is a venv without pip, such as one made by `uv venv`: it now installs pip into that venv first, with `ensurepip` or, where that is unavailable, `uv` ([#16300](https://github.com/can1357/oh-my-pi/pull/16300) by [@will-bogusz](https://github.com/will-bogusz))
- Reduced HTTP 413 failures on Factory Droid once a session's screenshots and pasted images pass Factory's 4.5 MB request limit: older inline images are now dropped to keep them under 3.5 MB, while the newest message's and newest tool result's images stay when they alone fit the limit; a custom gateway `baseUrl` is left alone ([#16288](https://github.com/can1357/oh-my-pi/pull/16288) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed hashline edits under an older tag overwriting the wrong line when their line numbers came from `grep -n`, `sed -n` or a `:raw` read: a shifted edit whose body matches the current line at those numbers, or that breaks the file's syntax, is now rejected with the current tag and lines ([#16383](https://github.com/can1357/oh-my-pi/pull/16383) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `PI_SESSION_FILE` in `eval` cells being a relative path when omp was started with a relative `--session-dir` (or `PI_CODING_AGENT_SESSION_DIR`), so it no longer worked once code changed directory ([#16442](https://github.com/can1357/oh-my-pi/pull/16442) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed waking a parked subagent re-sending its whole conversation without the prompt cache whenever other agents had started, finished or parked meanwhile ([#15523](https://github.com/can1357/oh-my-pi/issues/15523)) ([#16369](https://github.com/can1357/oh-my-pi/pull/16369) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `edit` accepting changes to lines nothing showed after a stale or unknown tag: a resend under the current tag from the rejection now passes the seen-line check only on the rows that rejection printed (or a retained `read` showed), so a line seen only through `bash` is no longer overwritten blind ([#16422](https://github.com/can1357/oh-my-pi/pull/16422) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed plugin settings marked `secret` being readable by other local users in `omp-plugins.lock.json`; the lockfile is now written owner-only (0600) ([#12999](https://github.com/can1357/oh-my-pi/issues/12999), [#16368](https://github.com/can1357/oh-my-pi/pull/16368) by [@jonasboos](https://github.com/jonasboos))
- Fixed agents misreading `computer.windows()` results on their first call ([#16299](https://github.com/can1357/oh-my-pi/pull/16299) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed GitLab merge request reads rendering `[object Promise]` instead of the description ([#16477](https://github.com/can1357/oh-my-pi/pull/16477) by [@adi-IL](https://github.com/adi-IL))
- Fixed `/restart` losing the active named profile and failing to resume its session ([#15742](https://github.com/can1357/oh-my-pi/pull/15742) by [@sapran](https://github.com/sapran))
- Fixed aborted and timed-out stdio MCP requests continuing to run on the server: OMP now sends `notifications/cancelled` with the original request id, once and never for `initialize`, after settling the call and without waiting on the pipe ([#16430](https://github.com/can1357/oh-my-pi/pull/16430) by [@alphastorm](https://github.com/alphastorm))
- Fixed the agent restarting on its own after you stopped it with Esc whenever a background subagent or job finished; the result is recorded in the transcript and the agent waits for your next message
- Fixed Mnemopi memory completions ignoring the memory role's thinking suffix, including one inherited from `tiny` or `smol` when `modelRoles.memory` is unset; each `retry.fallbackChains.memory` entry sends its own level, and `:off` disables reasoning ([#16378](https://github.com/can1357/oh-my-pi/pull/16378) by [@alphastorm](https://github.com/alphastorm))
- Fixed MCP tools running a call twice when the server connection dropped mid-request: a stdio request already written to the server, or an HTTP or legacy SSE request whose connection reset or closed after it was sent, now fails as non-retryable with a diagnostic saying it may have run, instead of being replayed after a reconnect; requests that never left OMP, including refused connections, still reconnect and retry once ([#16429](https://github.com/can1357/oh-my-pi/pull/16429) by [@alphastorm](https://github.com/alphastorm))
- Fixed `/move` path completion jumping into a subfolder on Tab: `..`, `.`, and `~` now complete to `../`, `./`, and `~/` before listing their children, a trailing `\` lists a folder on Windows, absolute Windows paths (`C:/…`) are no longer rewritten as relative paths, and the project directory is offered as `./` instead of `/`
- Fixed `edit` blaming boundary indentation when a one-row replacement only fails because its body ends with a trailing comma (e.g. the last element of a JSON array); the error now names the comma ([#16423](https://github.com/can1357/oh-my-pi/pull/16423) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a timed-out browser selector action dropping its match count without a word when omp could not count the matches; the error now says why ([#16389](https://github.com/can1357/oh-my-pi/pull/16389) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed every session in a project without `.vscode/mcp.json` logging a "[VS Code] Failed to read …/.vscode/mcp.json" warning; a missing file is now skipped silently, while an unreadable or unparsable one still warns ([#16434](https://github.com/can1357/oh-my-pi/pull/16434) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed agents opening pages in your own signed-in Chrome when `browser.relay` is on and you asked for a throwaway browser ([#16390](https://github.com/can1357/oh-my-pi/pull/16390) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the built-in `ts-no-tiny-functions` and `ts-promise-with-resolvers` rules reminding you about code they allow: exported functions, public class and object members, type guards, `if`/`try`/`catch` blocks, and never-settling `new Promise(() => {})` ([#16419](https://github.com/can1357/oh-my-pi/pull/16419) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` losing the last lines of a comma list that pairs ranges with a tail (`file:1-30,-30`, `file:1-30,:-30`), and erroring on the same list for `artifact://` and other internal URLs; both parts are now read ([#16435](https://github.com/can1357/oh-my-pi/pull/16435) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `edit` rejecting a placeholder tag (`#AUTO`, `#????`), a missing tag, or a header with no ops without naming the file's current tag; these now get the same reply as an unknown tag, so the retry can use that tag instead of a `read` ([#16425](https://github.com/can1357/oh-my-pi/pull/16425) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` line ranges and tails (`:9-11`, `:-50`) of macOS `.sample.txt` reports and `.cpuprofile` files returning lines of the generated profile summary instead of the file, so edits from them were rejected as stale; the summary now appears only on a whole-file read, without line numbers ([#16397](https://github.com/can1357/oh-my-pi/pull/16397) by [@will-bogusz](https://github.com/will-bogusz))
- Models whose provider strips images from requests, such as DeepSeek V4 Flash on Venice or NanoGPT, now get text compaction and text-only image handling like text-only models; snapcompact archived onto frames that reached them as `[image omitted]` placeholders, and history images were still processed and uploaded before being dropped ([#16436](https://github.com/can1357/oh-my-pi/pull/16436) by [@will-bogusz](https://github.com/will-bogusz))
- Line range reads of `ssh://`, URLs and other in-memory resources no longer return only the line above the range when that line fills the 50KB budget; the page now starts at the requested line, and byte-limit notices state the 50KB limit instead of the bytes shown ([#16391](https://github.com/can1357/oh-my-pi/pull/16391) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Auto-QA grievances sharing your home directory and login name with the qa.omp.sh collector; paths under your home are sent as `~/…`, and the login name inside labels and paths as `<user>`, including reports recorded before this fix ([#16409](https://github.com/can1357/oh-my-pi/pull/16409) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the `computer` tool's `control.acquire` prompt, left unanswered, failing the whole call with "Computer code execution timed out"; the prompt now expires shortly before the timeout and the call returns `reason: "unanswered"` ([#16388](https://github.com/can1357/oh-my-pi/pull/16388) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed reads whose optional leading context line exceeded the byte budget returning only the oversized-line notice or a preview of that context line and hiding the requested lines; the read now retries from the requested start without leading context ([#16485](https://github.com/can1357/oh-my-pi/pull/16485) by [@adi-IL](https://github.com/adi-IL)).
- Fixed `read path:N:raw` (and `:raw:N`, URLs included) returning a page from line `N` instead of the one line `N`; `grep` on internal and web URLs now filters `:N:raw` to that line too, and `:N-:raw` still runs on from `N` ([#16438](https://github.com/can1357/oh-my-pi/pull/16438) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed Anthropic web search answers breaking into separate paragraphs at every citation, with sentences split mid-way and lines starting with `.` ([#16396](https://github.com/can1357/oh-my-pi/pull/16396) by [@a-glapinski](https://github.com/a-glapinski))
- Fixed custom tools that import an `@oh-my-pi/*` package (such as `@oh-my-pi/pi-natives` or `@oh-my-pi/pi-utils`) failing to load with "Cannot find package" in the installed `omp` binary; they now get the host's copy, as extensions already did ([#16421](https://github.com/can1357/oh-my-pi/pull/16421) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed resuming a session selecting an abandoned branch after a late off-branch entry such as a background bash result; off-branch entries now record the active leaf they interrupted and replay restores it ([#16483](https://github.com/can1357/oh-my-pi/pull/16483) by [@adi-IL](https://github.com/adi-IL)).
- Fixed hashline `REM` deleting and `MV` moving a file under an invented or stale tag; a bare file op now needs the file's current tag, like a line edit ([#16381](https://github.com/can1357/oh-my-pi/pull/16381) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `write` deleting the leading numbers of every line in content such as hex dumps, disassembly and timestamped logs; it now removes copied `read` line numbers only when they count up by one, as `read` and `grep` print them ([#16441](https://github.com/can1357/oh-my-pi/pull/16441) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `auto` thinking chosen for the DEFAULT role in the `/model` hub reverting to the model's default effort (e.g. `max` on Z.AI `glm-5.3`) on the next launch ([#16370](https://github.com/can1357/oh-my-pi/issues/16370), [#16398](https://github.com/can1357/oh-my-pi/pull/16398) by [@alvadorn](https://github.com/alvadorn))
- Fixed Google Antigravity web search failing with false 429 quota-exhausted errors ([#11849](https://github.com/can1357/oh-my-pi/pull/11849) by [@jotafurtado](https://github.com/jotafurtado))
- Fixed omp exiting to the shell when the model picker (Alt+P) or model hub opened after compatibility extensions loaded ([#12293](https://github.com/can1357/oh-my-pi/issues/12293), [#12653](https://github.com/can1357/oh-my-pi/pull/12653) by [@wolfiesch](https://github.com/wolfiesch))
- Fixed todo lists set over RPC `set_todos` disappearing when the session is reloaded, resumed, or compacted; `RpcClient.setTodos()` sends the command ([#12590](https://github.com/can1357/oh-my-pi/pull/12590) by [@anthonyrisinger](https://github.com/anthonyrisinger))
- Fixed batch `task` calls silently running the default agent when a specialist such as `reviewer`, `scout`, or a custom agent was set at the top level instead of in `tasks[].agent`; the call is now rejected with that guidance ([#12610](https://github.com/can1357/oh-my-pi/pull/12610) by [@dbc-hbin](https://github.com/dbc-hbin))
- Fixed sessions started before an omp upgrade losing word completion and restarting the shared word-completion daemon every 30 seconds, which reloaded its model for every session on the new version; they now use the newer daemon ([#15610](https://github.com/can1357/oh-my-pi/issues/15610)) ([#16380](https://github.com/can1357/oh-my-pi/pull/16380) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed supported Bedrock Claude models falling back to soft instead of remote compaction ([#16343](https://github.com/can1357/oh-my-pi/pull/16343) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Fixed browser `tab.run(fn, [url])` and `browser.open("https://…")` failing with a bare "expects an options object"; the errors now say to pass `{ args: [...] }` and `browser.open({ url, name })` ([#16236](https://github.com/can1357/oh-my-pi/pull/16236) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the built-in `ts-set-map`, `ts-import-type` and `ts-no-any` rules reminding you about code they allow: an empty or computed `Set`/`Map`, a runtime `await import()`, or the word "any" in a comment ([#16242](https://github.com/can1357/oh-my-pi/pull/16242) by [@will-bogusz](https://github.com/will-bogusz))

## [18.12.3] - 2026-10-19

### Added

- Added the **Ask and remember** approval mode (`tools.approvalMode: always-ask-cached`, `--approval-mode always-ask-cached`): it also asks before file reads, and file prompts can remember the folder or the file, for this session or across sessions, through `approval-cache.db` ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- Added `/forget-approvals` to forget every file and folder approval Ask and remember has recorded ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- Extension `ui.approve()` hosts can render the new `prompt.grants` choices and answer `{ grant, always }`; hosts that ignore them keep answering `once`/`session`/`deny` ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- Extension and custom tools can declare `approvalCacheTargets` to take part in Ask and remember grants ([#16049](https://github.com/can1357/oh-my-pi/pull/16049) by [@Peribunt](https://github.com/Peribunt))
- Added `proc://<id>/streams` for bash jobs: it lists the command's pipes, and `proc://<id>/streams/<n>` shows what has crossed pipe `n` so far, so `cmd | tail -5` can be followed live without rerunning `cmd`
- Background job widgets are designed per job by the new `widget` model role (resolves like `smol` until you assign it): one request writes rules that read the job's output and its pipes (`cmd | tail` included), and every later update is computed locally with no further model calls or messages to the agent; a subagent gets a widget only once it says which output shows its progress, and a job with nothing worth charting gets none; turn them off with `async.widgets: false`
- Running subagents now show their current step, in their own words, on the task card; the periodic completion check also asks the subagent which output shows its progress, so the job widget knows what to chart
- The `wait` card shows the watched jobs as a row of tiles, each with its status, name (a subagent's in full), what it is doing, and its headline figure and live widget when it has one (a throughput chart with its target line, per-model bars, CI job status, trial progress), and a subagent's own completion estimate as a ring that turns from blue to green as it fills (hover the tile for the percentage); the HUD jobs pill shows the freshest job's headline and a mini chart, and hovering it opens a card with the running jobs as tiles; the jobs sheet shows the selected job's widget above its output, and the terminal status line appends the headline to the jobs count

### Changed

- While a subagent is focused, `/model`, `/switch`, `/effort`, `Alt+P`, `Ctrl+P`, and `Shift+Tab` change that subagent's model and thinking level (session-only) instead of telling you to return to the main session; `/model` and `Alt+M` open the session-only picker there, since role assignments configure the main session

### Fixed

- Fixed `omp skill list` omitting skills from a `skills.customDirectories` entry that starts with `~`; such an entry now resolves against your home directory, matching the skill loader ([#16347](https://github.com/can1357/oh-my-pi/pull/16347) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed `grep` treating a `;`-separated list of internal URLs (e.g. `artifact://44;artifact://43`) as one URI and refusing to search it; every listed resource is now searched ([#14091](https://github.com/can1357/oh-my-pi/issues/14091))
- Fixed `grep` refusing a web URL that carries a `:raw` (or `:conflicts`) selector before the page was fetched; the selector now reaches the fetch, so `:raw` searches the verbatim response body ([#14092](https://github.com/can1357/oh-my-pi/issues/14092))
- Fixed browser `role/<role>[name="…" exact]` selectors in Chromium and Tern tabs matching nothing for many names copied from `observe()`; a button or link with visible text is no longer matched by its `title` ([#16252](https://github.com/can1357/oh-my-pi/pull/16252) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/tan` clones with Mnemopi auto-recall re-sending the parent's recalled memories as an extra system-prompt block, which duplicated them and missed the parent's prompt cache ([#16337](https://github.com/can1357/oh-my-pi/issues/16337))
- Fixed legacy pi extensions that import `contentText` from pi-ai or `formatSkillsForPrompt` from pi-coding-agent, such as `pi-claude-bridge`, failing to load ([#16313](https://github.com/can1357/oh-my-pi/pull/16313) by [@Jerryx333](https://github.com/Jerryx333))
- Fixed legacy Pi plugins such as `pi-ssh-remote` crashing at session start when reading shell settings through `SettingsManager` ([#16256](https://github.com/can1357/oh-my-pi/issues/16256))
- Fixed newly authenticated models missing from the current session's scoped `/model` picker and model cycle after login, including setup-wizard sign-in, without changing the active model or widening the configured scope ([#16234](https://github.com/can1357/oh-my-pi/pull/16234) by [@lazy1523](https://github.com/lazy1523))
- Fixed the `computer` tool's `control.acquire` returning the same `{ active: false }` when nobody could be asked (a subagent or headless run) as when you declined; it now reports `reason: "no-ui"` or `reason: "denied"` ([#16295](https://github.com/can1357/oh-my-pi/pull/16295) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a browser screenshot waiting past its deadline when Chrome was slow to open a DevTools session; it now stops at the deadline ([#16230](https://github.com/can1357/oh-my-pi/pull/16230) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a parked subagent waking up with the `todo` tool and its instructions when messaged, though subagents are spawned without them ([#16281](https://github.com/can1357/oh-my-pi/pull/16281) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `wait` failing with "Skipped due to a queued background completion" when the job it was waiting for had just finished; it now returns that job's result, and a steer, peer message or aside arriving at the same moment no longer turns a settled job or waiting peer message into that skip ([#16301](https://github.com/can1357/oh-my-pi/pull/16301) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the second of two extension asides (`pi.sendMessage(…, { deliverAs: "aside" })`) sent together to an idle session being lost; it now reaches the agent after the first ([#16292](https://github.com/can1357/oh-my-pi/pull/16292) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed every idle agent woken by an `agent://all` broadcast answering the sender automatically, mostly to say the message was not for it; a direct message still gets the woken agent's turn back ([#16312](https://github.com/can1357/oh-my-pi/pull/16312) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a subagent woken by an IRC message sending its waker and parent every line of text it wrote that turn run together (`Checking.Answer.`) instead of just its final answer ([#16302](https://github.com/can1357/oh-my-pi/pull/16302) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a parent follow-up sent while a peer-woken subagent was running leaving the accepted `agent://` result unchanged and skipping the parent's completion ([#16305](https://github.com/can1357/oh-my-pi/issues/16305))
- Fixed `yield` reporting success while silently omitting unsupported root fields; such calls are now rejected with an error naming the fields ([#16317](https://github.com/can1357/oh-my-pi/issues/16317))
- Fixed `brew install` and `brew upgrade` of omp failing with a 403 behind corporate proxies ([#16264](https://github.com/can1357/oh-my-pi/pull/16264) by [@debanjanbasu](https://github.com/debanjanbasu))
- Fixed browser timeouts in the release binary surfacing as raw errors such as `Og: Navigation timeout of 7000 ms exceeded`; a timed-out `tab.goto` or `browser.open` now stops the pending load and keeps the tab, as running from source did ([#16266](https://github.com/can1357/oh-my-pi/pull/16266) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `find`, `glob` and `ast_grep` always refusing `ssh://` paths with "ssh:// access needs exec approval; this command was approved at read": they now ask for `exec` approval like `read` and `grep` do ([#16285](https://github.com/can1357/oh-my-pi/pull/16285) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a `conflict://*` write of per-id lines with literal values (`1: foo`, `2: bar`) writing all of them into every conflict block and reporting success; it now fails without touching the file and points to per-block `conflict://<N>` writes ([#16267](https://github.com/can1357/oh-my-pi/pull/16267) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed hashline block edits (`PUT N*:`, `CUT N*`) applying over block lines a `read` never fully showed, such as a line cut at the column cap, which silently dropped that line's tail; they are now rejected like the equivalent explicit range ([#16209](https://github.com/can1357/oh-my-pi/issues/16209))
- Fixed a resumed session's next snapcompact compaction losing the newest archived history once the archive passed 500k characters, and drawing `[Session persistence truncated large content]` into its frames; the archive's source text is now saved whole ([#16282](https://github.com/can1357/oh-my-pi/pull/16282) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/compact`, `/new` or a session switch during a running tool dropping that tool's result from the session file, so the model and a resumed session saw "No result provided" instead of what the tool returned ([#16241](https://github.com/can1357/oh-my-pi/pull/16241) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` middle-eliding large file pages into an artifact; a page past the output spill threshold now stops at a line boundary with an exact `:N` continuation ([#16277](https://github.com/can1357/oh-my-pi/issues/16277))
- Fixed an edit after a restart replacing a line that `read` or `grep` had shown cut at the column cap and silently dropping the rest of that line; such edits now ask for a full `:raw` read of the line first, while edits to lines within the cap still apply ([#16171](https://github.com/can1357/oh-my-pi/issues/16171))
- Fixed Enter on an unknown slash command such as `/not-a-command` running a command whose description happened to match it (e.g. `/loop`, which then resent every later prompt after each turn); Enter now sends what you typed, including as the deny-and-steer message for a pending tool approval, unless you select a suggestion first ([#16265](https://github.com/can1357/oh-my-pi/issues/16265))
- Fixed `read` of web pages dropping collapsed sections such as accordion and expander panels (e.g. a product page's "Item details" table); content in `<template>`, `<noscript>` and scripts stays out ([#16246](https://github.com/can1357/oh-my-pi/issues/16246))
- Fixed `/mcp reauth` and `/mcp add` opening an unrelated origin-root authorization server's login page when the authorization server an MCP server advertises in its protected-resource metadata has invalid metadata; discovery now uses only the advertised servers and reports the issuer mismatch naming the server ([#16339](https://github.com/can1357/oh-my-pi/issues/16339))
- Fixed auto thinking offering the judge effort levels the current model does not support, which could leave a sparse-ladder model on the wrong level; with at most one usable level under the ceiling it now skips the judge call ([#16327](https://github.com/can1357/oh-my-pi/pull/16327) by [@savanne-kham](https://github.com/savanne-kham))
- Fixed subagents that were cancelled, interrupted, timed out, or killed refusing messages as "hard-aborted and cannot be messaged or revived": a message (or Agent Hub revive/focus) now resumes them from their transcript with full context
- Fixed interrupting a focused subagent to send it a queued message (empty Enter) sometimes ending its run as cancelled before it read the message; the subagent now answers the message and keeps working
- Fixed sessions whose first reply starts with a todo plan getting a title without its icon and code: the plan's title refresh no longer replaces the card title that is still being generated
- Fixed generated titles that come out without an icon and code (a subagent's title, a title-model fallback, a malformed card reply) staying plain: they now get a card like `/rename` titles do
- Fixed running the test suite adding fixture titles (`PLAN`, `renamed session`, …) to your real `~/.omp/agent/history.db`

## [18.12.2] - 2026-10-18

### Added

- Added `computer.backgroundFallback` (`takeover` by default, or `refuse`): when a `computer` window input call has no background route, the tool reruns that one call in takeover, hands focus back to your app and says so in its result; `refuse` fails the call instead and also refuses the agent's own foreground requests (`takeover: true`, `raise()`, an activating `apps.open`, desktop input, and on macOS menus and `AXOpen`) ([#15191](https://github.com/can1357/oh-my-pi/pull/15191) by [@will-bogusz](https://github.com/will-bogusz))
- Added DeepSeek as a web search engine (`web/deepseek`), using DeepSeek's new Search API with your existing `DEEPSEEK_API_KEY` or stored `deepseek` credential
- Added `el.selectText(text, { prefix?, suffix?, select? })` to the macOS `computer` tool: it selects text (or places a caret) in a background app's text field without taking focus, moving the pointer or sending keys, so typing into that field replaces it ([#15175](https://github.com/can1357/oh-my-pi/pull/15175) by [@will-bogusz](https://github.com/will-bogusz))
- Added `{ takeover: true }` to computer-use `win.move`, so a hover that a window refuses in the background can be retried in the foreground ([#15173](https://github.com/can1357/oh-my-pi/pull/15173) by [@will-bogusz](https://github.com/will-bogusz))
- Added a `menu` option to the `computer` tool's `win.click`, `el.click`, `el.press` and `el.perform`, so on macOS the call that opens a menu also chooses its item, e.g. `menu: ["Add to", "Fonts"]` ([#15185](https://github.com/can1357/oh-my-pi/pull/15185) by [@will-bogusz](https://github.com/will-bogusz))
- Added `el.type(text)` and `el.press(chord)` to the `computer` tool, which send text and keys to that element instead of wherever its window's focus is; on macOS and Windows nothing is sent when the element cannot be addressed without taking your focus ([#15563](https://github.com/can1357/oh-my-pi/pull/15563) by [@will-bogusz](https://github.com/will-bogusz))
- Added: pressing Escape during takeover input now stops computer use for the rest of the turn, and that session's later `computer` calls are refused, unsent, until your next message ([#15564](https://github.com/can1357/oh-my-pi/pull/15564) by [@will-bogusz](https://github.com/will-bogusz))
- Added the `computer` tool's `UserIntervened` error on macOS: input into an app you have used since the agent last read its window fails without sending, and the agent is told to read the window again and keep your edits ([#15562](https://github.com/can1357/oh-my-pi/pull/15562) by [@will-bogusz](https://github.com/will-bogusz))
- Added `tui.completeScrollback`: rows a growing HUD or dialog pushes off screen go straight to scrollback instead of missing from it until it shrinks ([#15692](https://github.com/can1357/oh-my-pi/pull/15692) by [@Ilm-Alan](https://github.com/Ilm-Alan))

### Changed

- The `computer` tool and its errors no longer tell the model to retry with `takeover: true`, and its instructions tell it never to call `raise()` or `apps.open(…, { activate: true })` to make input work ([#15191](https://github.com/can1357/oh-my-pi/pull/15191) by [@will-bogusz](https://github.com/will-bogusz))
- Computer-use window input with `takeover` omitted now stays in the background after `computer.control.acquire`, so an acquired grant no longer activates the target app or moves the user's pointer; pass `takeover: true` for foreground input ([#15173](https://github.com/can1357/oh-my-pi/pull/15173) by [@will-bogusz](https://github.com/will-bogusz))
- Pressing Escape in your own app no longer stops the `computer` tool's background window input unless task control is held; Escape in omp still interrupts it, and physical Escape still stops takeover input ([#15176](https://github.com/can1357/oh-my-pi/pull/15176) by [@will-bogusz](https://github.com/will-bogusz))
- Added Box questions to `ChainJudge`: they go only to Jev judges that answer them, and the box edges measure the image you passed even when it was padded to fit Jev's size bounds
- A relay `browser.open` without `app.target` now opens its own background tab instead of adopting the visible one (after reinstalling the relay extension; older ones select it), and `browser.close` closes it; `app.target` still borrows an existing tab ([#16119](https://github.com/can1357/oh-my-pi/pull/16119) by [@nnnnoel](https://github.com/nnnnoel) and [@will-bogusz](https://github.com/will-bogusz))
- Computer-use `win.menu.items` now needs `exec` approval and is rejected in `read_only` runs, since on macOS it makes the window key in its own application before reading its menus ([#15184](https://github.com/can1357/oh-my-pi/pull/15184) by [@will-bogusz](https://github.com/will-bogusz))
- The `computer` tool no longer takes over your screen for macOS drags and holds on sliders, scroll bars, splitters and steppers, modified clicks, right-clicks and scrolls; they run in the background ([#15185](https://github.com/can1357/oh-my-pi/pull/15185) by [@will-bogusz](https://github.com/will-bogusz))
- The default `judge` role now uses TypeSafe Jev 1.14 (`typesafe/jev-1.14.0`, then `openrouter/typesafe/jev-1.14`): `jev-latest` is TypeSafe's stable alias and answered as `jev-1.13.0`
- Idle compaction on a 1-hour prompt cache (Anthropic long retention) now runs just before the cache entry expires, about 54 minutes after the last request, so the summary still reads the cached context; `compaction.idleTimeoutSeconds` still applies with a 5-minute cache or an unknown lifetime ([#16198](https://github.com/can1357/oh-my-pi/pull/16198), [#16204](https://github.com/can1357/oh-my-pi/pull/16204) by [@H4vC](https://github.com/H4vC))
- Tool-call intents now say what the agent wants from the call's output and what it already knows (e.g. "Find where the retry delay is computed and whether it honours Retry-After; the client is in http.py") instead of a short label like "Reading config file"

### Fixed

- Fixed repeated status commands such as `/goal show` showing nothing after the first few times in a native terminal when the text had not changed
- Fixed browser relay tabs that a browser already had open when its extension connected staying invisible to omp until they changed; opening such a tab by `app.target` could fail with "Selected tab did not become available before omp could attach"
- Fixed Ollama Cloud sessions compacting too early on stripped thinking or too late after switching from another model ([#16164](https://github.com/can1357/oh-my-pi/issues/16164))
- Fixed Google sign-in rejecting the `/login perplexity` SSO browser window with "This browser or app may not be secure"; the sign-in browser no longer runs in automation mode ([#16141](https://github.com/can1357/oh-my-pi/issues/16141))
- Fixed `task.softRequestBudget` never stopping Cursor subagents ([#16182](https://github.com/can1357/oh-my-pi/pull/16182) by [@joseotaviorf](https://github.com/joseotaviorf))
- Fixed image judgments (`judge()`/`judge_batch()` with images) leaving TypeSafe Jev for the local `tiny` model whenever an image fell outside Jev's 280–1568 px bounds, which most screenshots do: images are now resized into the bounds, and strips padded, before Jev sees them
- Fixed a Codex turn stopping on "Request failed … unsupported_native_inflight_message" when you sent a message while the response was writing text; the session now keeps the partial reply and continues with your message
- Fixed the `bash` tool dropping variables, functions, and shell options between calls whenever auto-background was on (the default): a call that starts in the foreground now runs in the session's persistent shell, a failing command under `set -e` or an `exit` no longer resets that shell, and a call that overlaps a still-running one says it ran in a temporary shell ([#16153](https://github.com/can1357/oh-my-pi/pull/16153) by [@alphastorm](https://github.com/alphastorm))
- Fixed the macOS `computer` tool's `StaleRef` for an element the app rebuilt in place, such as an Automator rule popup after its neighbour changed, leaving the agent to re-read the window: it now names the one element of the window with the fields the ref was read with, for the agent to check before acting on it ([#15574](https://github.com/can1357/oh-my-pi/pull/15574) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed an eval cell's `timeout` aborting an awaited `tool.task(...)` or `tool.wait(...)` and losing its subagents' results: time spent waiting on them no longer counts against the cell, as with `agent()` handles, while a turn cancel still stops them ([#16154](https://github.com/can1357/oh-my-pi/pull/16154) by [@alphastorm](https://github.com/alphastorm))
- Fixed the Up arrow crashing omp with `text.replace is not a function` when `history.db` was damaged; recall skips unreadable rows, and a damaged store is moved aside to `history.db.corrupt-*` with every readable prompt, session title, and recap copied into its replacement ([#15751](https://github.com/can1357/oh-my-pi/pull/15751) by [@Shadorain](https://github.com/Shadorain))
- Fixed browser `tab.screenshot()` raising Chrome over the app you were typing in and switching its visible tab; background tabs and windows behind other apps are now captured in place, including ones idle long enough that Chrome stopped drawing them, as is a relay or `app.cdp_url` tab the user switched away from ([#15174](https://github.com/can1357/oh-my-pi/pull/15174) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed tabs omp opens through a relay shared by two browsers landing in whichever browser reconnected last; they open in the browser of the tab omp used last, else the one showing the first selected tab ([#16119](https://github.com/can1357/oh-my-pi/pull/16119) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a relay `browser.close` after a browser restart closing a tab the user had opened since, when Chrome reused the old tab's id; a tab omp opens while its browser's relay extension reconnects now waits for it instead of opening in another browser, and one Chrome finishes creating after the extension's connection dropped is closed ([#16119](https://github.com/can1357/oh-my-pi/pull/16119))
- Fixed `computer.run` and browser `tab.run` silently dropping `args` that were not an array (such as `{ args: { path } }`) or were given with a code string, so the function ran without them after its first steps had already acted; both now throw before the run starts, while omitted or `null` `args` still pass none ([#16149](https://github.com/can1357/oh-my-pi/pull/16149) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `computer` helpers or browser tab calls started together (such as `Promise.all` over `computer.window`) failing with a bare "Computer worker is busy" or "Tab … is busy"; the error now says to await each call before starting the next, or group the steps in one `computer.run` or `tab.run` ([#16149](https://github.com/can1357/oh-my-pi/pull/16149) by [@will-bogusz](https://github.com/will-bogusz))
- Commands in `bash` can hand `skill://`, `local://`, and other file-backed URLs to external programs again (`python skill://example-skill/tool.py "query"`), and can run them from a `cd`'d writable URL directory such as `local://`; a URL the provider rejects, such as an unknown skill, now fails the command with the provider's error ([#14838](https://github.com/can1357/oh-my-pi/pull/14838) by [@koyzdev](https://github.com/koyzdev))
- Fixed `computer.apps.open` returning before the app had a window, or never giving a hidden running app one; it now returns the app's frontmost window as `window`, waiting up to 3 s on macOS ([#15184](https://github.com/can1357/oh-my-pi/pull/15184) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a key you were typing on macOS arriving twice or more when omp exited after computer use ([#15562](https://github.com/can1357/oh-my-pi/pull/15562) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `omp --restore` and `/retry` reporting nothing to retry for a turn cut off by a process exit in a session that had used `eval`; the interrupted turn now continues ([#16195](https://github.com/can1357/oh-my-pi/issues/16195))
- Fixed session loading on Windows treating a session path with a regular-file component as a missing session (an empty session) instead of rejecting it with `ENOTDIR` like POSIX does ([#16145](https://github.com/can1357/oh-my-pi/pull/16145) by [@jchanghong023](https://github.com/jchanghong023))
- Fixed models from extension providers listed in `enabledModels` or `--models` missing from `/model`, the Ctrl+P cycle and the startup model scope notice until the background catalog refresh finished ([#16096](https://github.com/can1357/oh-my-pi/pull/16096) by [@skipper019](https://github.com/skipper019))

## [18.12.1] - 2026-10-17

### Breaking Changes

- Removed `display()` from eval in both Python and JavaScript; `print` (and `console.log` in JavaScript) covers it

### Added

- Added `advisor.continueSeverity` (`nit`, `concern`, `blocker`) to choose the minimum advisor note severity that wakes the agent after it finished with a final answer; lower-severity notes stay as a card at the end of the transcript
- Printed DataFrames/Series render as tables, large dicts/lists and objects as JSON trees, and Markdown objects as Markdown for the user, while the model sees the printed text
- Printing a figure or image in eval attaches the image to the result

### Changed

- An advisor `concern` raised after the agent's final answer now continues the run by default instead of waiting at the end of the transcript; set `advisor.continueSeverity` to `blocker` for the previous behavior

### Fixed

- Fixed context-file `@` imports failing to load paths containing backslash-escaped spaces ([#16090](https://github.com/can1357/oh-my-pi/issues/16090))

## [18.12.0] - 2026-10-17

### Added

- Added `statusLine.segmentOptions.pi.showProfile`: set it to `false` to hide the profile name next to the `π` brand, for example when each profile already has its own theme ([#16063](https://github.com/can1357/oh-my-pi/pull/16063) by [@shgew](https://github.com/shgew))
- Added `sharpshooter.minPromptLength` (default 16, minimum 2) to control the shortest prompt Sharpshooter extracts decisions from ([#16043](https://github.com/can1357/oh-my-pi/pull/16043) by [@bigHippoZz](https://github.com/bigHippoZz))

### Changed

- With a first-party Anthropic model on the official API selected, the interactive UI opens the API connection at startup, on model switch, and when you start typing, so the next turn skips connection setup; third-party gateways and custom endpoints are never probed ([#16044](https://github.com/can1357/oh-my-pi/pull/16044) by [@H4vC](https://github.com/H4vC))
- The API connection warm-up now covers every built-in provider (Copilot, OpenAI, Gemini, OpenRouter, …), not only Anthropic: between turns it keeps the connection your last request used open, through the configured proxy and CA settings, so the next turn skips connection setup; custom `models.yml` providers, built-in providers pointed at a gateway, and local servers are never probed ([#16086](https://github.com/can1357/oh-my-pi/pull/16086) by [@H4vC](https://github.com/H4vC))
- Snapcompact now shows an imaged `read` result's indentation as count brackets (`[»2]` two tabs, `[·4]` four spaces) and keeps its `[path#TAG]` header as text, so edits from imaged reads keep the right indentation and tag ([#15899](https://github.com/can1357/oh-my-pi/pull/15899) by [@apoc](https://github.com/apoc))
- A custom model's explicit `contextWindow` or `maxTokens` in `models.yml` now wins over the catalog's limit rules for that model id, which previously overwrote it ([#16094](https://github.com/can1357/oh-my-pi/pull/16094) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed Claude Opus 5.5 replies sent between tool calls (for example an answer to a question asked mid-task) being folded into the "Thought" block; they now show as normal reply text in the transcript, print mode, ACP clients, and HTML exports
- Fixed the shell's `du --time=ctime` (also `status`) printing `???` on Windows; it now shows the last write time, as `stat` already does for the status-change time
- Fixed the shell's `rmdir dir/.` on Windows removing `dir` (and `rmdir x/..` the parent); like POSIX it now fails with `Invalid argument` / `Directory not empty`
- Fixed the shell's `dd if=DIR` on Windows failing with `failed to open ...: Permission denied`; like POSIX it now opens the directory and reports `error reading ...: Is a directory` with the transfer statistics
- Fixed the LSP mux returning from shutdown before its language-server children exited, and spawning a duplicate language server when a session reconnected while the previous one was still closing its documents
- Fixed the startup connection warm-up silently doing nothing on Windows, where Bun's `fetch.preconnect` throws ([#16086](https://github.com/can1357/oh-my-pi/pull/16086) by [@H4vC](https://github.com/H4vC))
- Fixed the RPC frame codec (`modes/rpc/rpc-frame`) failing to bundle for Node because it pulled in Bun-only modules and the native addon ([#16072](https://github.com/can1357/oh-my-pi/pull/16072) by [@oyty](https://github.com/oyty))
- Fixed `auth-gateway` strict probes sending a raw token instead of the structured credential blob for Alibaba Coding Plan and Snowflake logins ([#16092](https://github.com/can1357/oh-my-pi/pull/16092) by [@H4vC](https://github.com/H4vC))
- Fixed a prompt sent while Esc was still interrupting the previous turn never settling, so a message steered in as it ended stayed queued instead of running ([#16038](https://github.com/can1357/oh-my-pi/pull/16038) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed isolated tasks freezing the host when the checkout holds linked worktrees of the same repository (e.g. gitignored `.claude/worktrees/`); those worktrees are no longer snapshotted as nested repos ([#16068](https://github.com/can1357/oh-my-pi/issues/16068))
- Fixed `edit` moves dropping executable permissions in hashline, patch, and apply_patch modes ([#16042](https://github.com/can1357/oh-my-pi/pull/16042) by [@mottopanikeiku](https://github.com/mottopanikeiku))
- Fixed leaving a subagent view before its transcript finished replaying leaving rows of both sessions on screen, dropping the start of one, and clearing native scrollback twice; transcript rebuilds now run one at a time and a superseded rebuild is discarded without painting ([#16066](https://github.com/can1357/oh-my-pi/pull/16066) by [@cagedbird043](https://github.com/cagedbird043))
- Fixed Cursor task subagents losing their final report when it follows tool calls in the same turn ([#16059](https://github.com/can1357/oh-my-pi/issues/16059)).
- Fixed SQLite read continuation hints dropping filters and sort order or truncating the next-page selector ([#16040](https://github.com/can1357/oh-my-pi/pull/16040) by [@mottopanikeiku](https://github.com/mottopanikeiku))
- Fixed SQLite table reads omitting generated columns from sample rows and query results, and rejecting sort orders on those columns ([#16041](https://github.com/can1357/oh-my-pi/pull/16041) by [@mottopanikeiku](https://github.com/mottopanikeiku))
- Fixed video timestamp selectors (`clip.mp4:2s`, `clip.mp4:0:05`) failing for files outside the session cwd, which also reported a colon-mangled path when the video was missing. ([#16056](https://github.com/can1357/oh-my-pi/pull/16056) by [@adi-IL](https://github.com/adi-IL))
- Fixed recovery of hashed session directories for projects under a temporary directory inside home, including the default Windows temp directory ([#15929](https://github.com/can1357/oh-my-pi/pull/15929) by [@jchanghong023](https://github.com/jchanghong023)).
- Fixed approval prompts for `xd://` device dispatches and direct MCP tools to show readable, indented arguments with multiline content expanded into blocks ([#15589](https://github.com/can1357/oh-my-pi/issues/15589), [#16048](https://github.com/can1357/oh-my-pi/pull/16048) by [@KunoLu](https://github.com/KunoLu)).
- Fixed `retry.fallbackChains` warning "references unknown model" at startup for models a discovery provider loads once its background refresh finishes (e.g. Copilot and Cursor `-1m` variants); a model still missing after discovery is warned about once ([#16061](https://github.com/can1357/oh-my-pi/pull/16061) by [@gchai](https://github.com/gchai))
- Fixed GitHub Copilot models that only discovery lists (e.g. `-1m` variants) going missing at startup when two Copilot accounts are signed in ([#16061](https://github.com/can1357/oh-my-pi/pull/16061) by [@gchai](https://github.com/gchai))
- Fixed Cursor models that only discovery lists (e.g. `-1m` variants) staying unavailable at startup until a background refresh whenever the stored Cursor access token had expired; the startup cache read now uses the same account key as the discovery write ([#16061](https://github.com/can1357/oh-my-pi/pull/16061) by [@gchai](https://github.com/gchai))
- Fixed `var` declared inside a top-level control block disappearing after an awaited JavaScript Eval cell ([#15859](https://github.com/can1357/oh-my-pi/issues/15859)).
- Fixed the eval runtime-state reminder omitting live Python kernels, so retained Python state no longer reads as dead or absent; Python kernels are listed with their generation, alive/dead status, and `%load` scripts like JavaScript kernels ([#16032](https://github.com/can1357/oh-my-pi/issues/16032)).
- Fixed a browser call hanging for about 21 s, and its tab staying listed but dead, when the tab's worker crashed (such as on an error inside Puppeteer): the call fails at once with the cause and the next call continues on the same page ([#16037](https://github.com/can1357/oh-my-pi/pull/16037) by [@alnaggar-dev](https://github.com/alnaggar-dev) and [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/restart` losing explicitly opened session files outside the default session directories by resuming the persisted file directly ([#16030](https://github.com/can1357/oh-my-pi/pull/16030) by [@appboypov](https://github.com/appboypov))
- Fixed a failed `todo` call's hidden reminder resurfacing on the next prompt with an outdated list after the agent had already retried successfully ([#16001](https://github.com/can1357/oh-my-pi/issues/16001))
- Fixed TypeSafe image-cache reuse when only ignored image detail changes ([#16002](https://github.com/can1357/oh-my-pi/pull/16002) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Fixed `ssh://` ignoring a `ControlPath` from `~/.ssh/config`, so it now reuses an already-authenticated master (e.g. on MFA/keyboard-interactive hosts) instead of failing with `Permission denied` ([#15974](https://github.com/can1357/oh-my-pi/issues/15974))
- Fixed `--session-dir <dir> --resume <id>` not finding a transcript that is a symlink in that directory, the session lists and id-prefix lookups skipping symlinked transcripts the same way, and a resume that must rewrite such a transcript replacing the link instead of updating the file it points at; a project bucket that is itself a symlink is no longer traversed, so a scan cannot leave the sessions root and no session is listed twice ([#15878](https://github.com/can1357/oh-my-pi/issues/15878), [#15882](https://github.com/can1357/oh-my-pi/pull/15882) by [@AnxForever](https://github.com/AnxForever))
- Fixed restarting an interactive session with SIGTERM disabling a rotating Anthropic OAuth login and requiring `/login` again ([#15845](https://github.com/can1357/oh-my-pi/issues/15845)).
- Fixed URL `read` dropping everything past 500,000 characters: tail selectors, URL `grep`, and the linked full-output artifact now reach the whole response body ([#15768](https://github.com/can1357/oh-my-pi/issues/15768)).
- Fixed `find` (tool and `omp find`) reporting "no hits" when every judge request failed; it now reports `find unavailable` with a hint to use grep, flags partial runs with how many judge requests failed, and exposes the status as `coverage` in its details and `--json` output ([#15744](https://github.com/can1357/oh-my-pi/issues/15744))
- Fixed resumed sessions with `eval` history (`--continue`, `--resume`) missing the prompt cache after the previous process's first request ([#15736](https://github.com/can1357/oh-my-pi/issues/15736))
- Fixed a failed streamed edit preview ending the whole run without retry: the harness now re-drives the turn with the preview diagnostic so the model can read the file again and correct the patch, and gives up with a notice only after two recoveries
- Fixed MCP OAuth login requesting every scope in an authorization server's catalogue when the protected resource advertises no scopes; `/mcp reauth` now falls back to configured scopes or authorization-server defaults ([#15996](https://github.com/can1357/oh-my-pi/pull/15996) by [@unclesamwk](https://github.com/unclesamwk)).
- Fixed the incomplete-todo stop reminder firing (and resuming work) when the agent's final message asks for permission or a decision before a closing status line, through "If you confirm, I'll…"/"Separately, tell me…"-style requests, or with a non-English question followed by another sentence ([#15986](https://github.com/can1357/oh-my-pi/issues/15986))

## [18.11.3] - 2026-10-16

### Breaking Changes

- Extension `ui.approve()` hosts receive an optional `session` choice label and answer `"once"`, `"session"`, or `"deny"` instead of a boolean

### Added

- Added `imageCountBudget` to custom models and `modelOverrides` in models.yml, so a custom gateway can state its host's image limit instead of the default of 5; past that limit the oldest images were dropped on every new image, which rewrote the provider's prompt cache ([#15002](https://github.com/can1357/oh-my-pi/issues/15002), [#15969](https://github.com/can1357/oh-my-pi/pull/15969) by [@aramalipoor](https://github.com/aramalipoor))
- The status line names the active profile next to the `π` brand (`π-work`), so sessions from different profiles are distinguishable at a glance; the default profile is unchanged ([#15622](https://github.com/can1357/oh-my-pi/pull/15622) by [@matthewrball](https://github.com/matthewrball))
- Added opt-in `prewalk.auto` (`off`, `suggest`, or `on`): the native judge decides per task whether to arm a prewalk handoff to `prewalk.autoTarget`, and the next task starts back on the planning model ([#16026](https://github.com/can1357/oh-my-pi/pull/16026) by [@taibenvenuti](https://github.com/taibenvenuti))
- Added `/seance` and the task `seance` agent: consult a saved session read-only, in place, without resuming it or copying its artifacts; pick the source and an optional model from pickers, and send follow-ups to the consultant ([#15036](https://github.com/can1357/oh-my-pi/pull/15036) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))

### Changed

- Tool approval prompts list Approve, Approve `<tool>` for this session, and Deny again: with an empty composer, pick with the arrow keys and Enter; typing in the composer denies and steers instead, and the Deny row reads "Deny and send message" while you do

### Fixed

- Fixed the Isolate Subagents setting description implying that all tasks run isolated; each task must opt in with `isolated: true` ([#15987](https://github.com/can1357/oh-my-pi/issues/15987)).
- Fixed `read` labeling re-encoded images with the display format instead of the source file's format; it now identifies both when they differ ([#15890](https://github.com/can1357/oh-my-pi/issues/15890)).
- Fixed `omp -p` and `task` subagents reporting a clean finish with an earlier answer when a context overflow could not be compacted enough to retry; the overflow error is now the run's outcome ([#15897](https://github.com/can1357/oh-my-pi/pull/15897) by [@nhthung](https://github.com/nhthung))
- Fixed Cursor's Shell tool killing commands once its `block_until_ms` wait elapsed; the wait no longer sets the kill deadline, which comes from Cursor's `hard_timeout` or the bash default ([#15898](https://github.com/can1357/oh-my-pi/pull/15898) by [@nhthung](https://github.com/nhthung))
- Fixed an interrupted prompt's late setup cleanup marking the next prompt idle early, allowing overlapping submissions and releasing sleep prevention mid-turn ([#15946](https://github.com/can1357/oh-my-pi/issues/15946))
- Fixed hashline `REM` hiding the path-recovery warning when a nonexistent path matched an earlier-read file ([#15957](https://github.com/can1357/oh-my-pi/issues/15957)).
- Fixed tool downloads (`sd`, `sg`, `yt-dlp`, `trafilatura`) failing with `GitHub API error: 403` on a machine whose egress IP has spent GitHub's anonymous 60/hour budget; the release lookup now sends `GITHUB_TOKEN`/`GH_TOKEN` like omp's other GitHub API call sites ([#15981](https://github.com/can1357/oh-my-pi/pull/15981) by [@iacore](https://github.com/iacore))
- Background local memory extraction now stops after one bounded retry budget on repeated OpenAI-compatible 429 responses instead of multiplying transport, provider, and completion retries ([#15826](https://github.com/can1357/oh-my-pi/issues/15826)).
- Fixed a message-result subagent resumed by typing into its focused session leaving `agent://<id>` empty and never reporting its final reply to the parent ([#15948](https://github.com/can1357/oh-my-pi/issues/15948))
- Fixed `read` of an RSS or Atom feed showing `Untitled` for every item and dropping feed titles, descriptions, dates, and RSS item links ([#15954](https://github.com/can1357/oh-my-pi/issues/15954))
- Fixed `read` showing a binary notice instead of an HTML page when a server sends unlabeled gzip to the first request but decodable HTML to the second ([#15956](https://github.com/can1357/oh-my-pi/issues/15956))
- Fixed `read` returning a homepage's site-wide feed or a page's site-wide `llms.txt` alternate instead of the requested page ([#15955](https://github.com/can1357/oh-my-pi/issues/15955)).
- Fixed `ast_grep` reporting a clean "No matches found" for a pattern that does not parse in the target language (e.g. a bare C# identifier); it now lists the pattern's ERROR node as a parse issue ([#15950](https://github.com/can1357/oh-my-pi/issues/15950))
- Fixed `--resume <id>` and session listings skipping transcripts placed in the session directory as symlinks ([#15878](https://github.com/can1357/oh-my-pi/issues/15878), [#15884](https://github.com/can1357/oh-my-pi/pull/15884) by [@peda-cos](https://github.com/peda-cos))
- Fixed sessions with a deferred-connecting MCP server listing every routed MCP tool twice, once as a mount notice and once in route guidance ([#15982](https://github.com/can1357/oh-my-pi/pull/15982) by [@zcyoung2000](https://github.com/zcyoung2000))

### Removed

- Removed the built-in `rs-parking-lot` rule; Rust edits using `std::sync::{Mutex, RwLock}` with `.lock().unwrap()` are no longer steered to `parking_lot`

## [18.11.2] - 2026-10-16

### Added

- Added `lsp.requestTimeout` setting to configure wait durations for language server diagnostics and requests
- Added `omp auth-gateway serve --clients=<file>`: per-client bearer tokens, each limited to listed models and broker OAuth accounts with no fallback to other accounts or API keys, re-read while serving ([#5098](https://github.com/can1357/oh-my-pi/issues/5098), [#15900](https://github.com/can1357/oh-my-pi/pull/15900) by [@alphastorm](https://github.com/alphastorm))

### Changed

- The `lsp` tool now uses `lsp.requestTimeout` to dynamically adjust both call deadlines and project-aware diagnostic wait times, with support for per-call overrides
- Reduced CPU overhead during syntax checks and automatic edit repairs ([#15904](https://github.com/can1357/oh-my-pi/pull/15904) by [@iliaal](https://github.com/iliaal)).
- Reduced status-line refresh overhead while subagents have long conversations ([#15874](https://github.com/can1357/oh-my-pi/pull/15874) by [@iliaal](https://github.com/iliaal)).
- Agents now send `todo` updates alongside their next tool call instead of spending a separate model turn on them ([#15402](https://github.com/can1357/oh-my-pi/pull/15402) by [@will-bogusz](https://github.com/will-bogusz))
- The Shared Language Servers setting now says what it does: each connection gets its own server, and a released one is reused while another omp instance keeps the project's mux running ([#14633](https://github.com/can1357/oh-my-pi/pull/14633) by [@jorgoose](https://github.com/jorgoose))
- Memories saved explicitly through the extension `memory.save` API are now stored as `stated` rather than `unknown`, so they rank as deliberate memories in Mnemopi recall ([#13824](https://github.com/can1357/oh-my-pi/pull/13824) by [@sjawhar](https://github.com/sjawhar))

### Fixed

- Fixed prewalk switching models during read-only MCP lookups through `write xd://` when the server marks the tool read-only ([#15994](https://github.com/can1357/oh-my-pi/issues/15994))
- Fixed Ctrl+C printing `9;5u` in the shell after force-quitting omp with a third Ctrl+C while it was still closing the session
- Fixed Smart unexpected-stop recovery continuing finished answers, which added extra "nothing more to add" turns
- Fixed `grep` searching only the first 4 MB of a file named directly, so later matches were reported as absent; the whole file is now searched, and a multiline pattern, which still reads only the first 4 MB, says so in its no-match headline ([#15942](https://github.com/can1357/oh-my-pi/issues/15942))
- Fixed browser `uploadFile` failing with "Not allowed" through the relay or into a Chrome on another machine, stalling behind macOS folder-privacy prompts, and breaking the tab on large drop-zone files ([#15489](https://github.com/can1357/oh-my-pi/pull/15489) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `uploadFile` sending a stale copy of a file rewritten without changing its size or timestamp, failing on folders that contain a symlink loop, and deleting copies a still-open attached page could read after a repeat upload
- Fixed plan mode (including plan-yolo) looping on `write xd://propose` forever when an extension provides a tool named `write`; the extension tool is left out of plan mode with a warning, since only the built-in `write` can submit plans ([#14030](https://github.com/can1357/oh-my-pi/issues/14030), [#14438](https://github.com/can1357/oh-my-pi/pull/14438) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed legacy Mnemopi bank databases staying open after the recall bank probe, which could block deleting them on Windows ([#14584](https://github.com/can1357/oh-my-pi/pull/14584) by [@yshihao636](https://github.com/yshihao636))
- Fixed startup skipping a configured default fallback whose provider authenticates only through another provider's key (e.g. `xai-oauth` via `XAI_API_KEY`) and picking an unrelated model instead ([#15781](https://github.com/can1357/oh-my-pi/pull/15781))
- Fixed slower startup when the configured default model is unavailable and no fallback chain is configured ([#15781](https://github.com/can1357/oh-my-pi/pull/15781))
- Fixed `read` directory listings printing a directory's raw listing error, whose tabs, newlines, or control characters could break the transcript; `[unreadable: …]` is now a single bounded line ([#15789](https://github.com/can1357/oh-my-pi/pull/15789))
- Fixed a `^` model mention sent while the agent is working (steer, follow-up, or queued skill prompt) never announcing its new `m<N>` alias to the model ([#14093](https://github.com/can1357/oh-my-pi/issues/14093), [#14322](https://github.com/can1357/oh-my-pi/pull/14322) by [@holny](https://github.com/holny))
- Fixed large session files ending in a truncated record not being repaired on load, unlike small ones ([#14582](https://github.com/can1357/oh-my-pi/pull/14582) by [@yshihao636](https://github.com/yshihao636))
- Fixed a read-only subagent's rejected `write` reading as a dead end: when `yield` is available, the rejection now names it as the way to return the content ([#14308](https://github.com/can1357/oh-my-pi/issues/14308), [#14470](https://github.com/can1357/oh-my-pi/pull/14470) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed `/retry` after an interrupt leaving later advisor notes and extension asides unable to wake the agent until the next typed prompt ([#14831](https://github.com/can1357/oh-my-pi/pull/14831) by [@daandden](https://github.com/daandden))
- Fixed session titles and idle recaps disappearing after a corrupt `history.db` was quarantined and recreated, and a briefly busy store disabling the session index for the rest of the session ([#13929](https://github.com/can1357/oh-my-pi/issues/13929), [#14361](https://github.com/can1357/oh-my-pi/pull/14361) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed pasting a screenshot with ⌘V into omp running over SSH from Tern or kitty failing with `Clipboard is empty` or `Image not found` ([#15369](https://github.com/can1357/oh-my-pi/pull/15369) by [@LoneExile](https://github.com/LoneExile))
- Fixed native hook discovery silently ignoring hooks symlinked into `hooks/pre` or `hooks/post` ([#14189](https://github.com/can1357/oh-my-pi/issues/14189), [#14536](https://github.com/can1357/oh-my-pi/pull/14536) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed headless Linux containers without a system D-Bus logging a `Failed to acquire power assertion` warning on every turn; the missing backend is now noted once at debug level ([#14591](https://github.com/can1357/oh-my-pi/pull/14591) by [@tahakotil](https://github.com/tahakotil))
- Fixed a project's daemon broker staying unreachable after its runtime directory was deleted while it ran (`proc://`, `wait`, shared LSP and the shared browser failed with `connect ENOENT …/broker.sock`); the broker now releases the project within seconds of losing its socket and the next request starts a fresh one ([#14466](https://github.com/can1357/oh-my-pi/pull/14466) by [@nick-maderight](https://github.com/nick-maderight))
- Fixed SQL and Redis sessions stalling after a rewrite raced an append; later turns now republish after the backend recovers ([#15612](https://github.com/can1357/oh-my-pi/pull/15612) by [@sjawhar](https://github.com/sjawhar))
- Fixed OpenAI Codex web search failing with "No Codex OAuth credentials found" when only `OPENAI_CODEX_OAUTH_TOKEN` is set ([#12537](https://github.com/can1357/oh-my-pi/issues/12537), [#14337](https://github.com/can1357/oh-my-pi/pull/14337) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed `yield` rejecting a valid `data` result when a non-strict provider also filled `error` with a placeholder such as `unused` or `n/a`; a real error alongside `data` is still rejected, now with exact resend instructions ([#15633](https://github.com/can1357/oh-my-pi/pull/15633) by [@Komzpa](https://github.com/Komzpa))
- Fixed secret redaction replaying Gemini tool calls with their original `thoughtSignature` after rewriting the call arguments; a rewritten call now drops the signature, as rewritten thinking already did ([#14392](https://github.com/can1357/oh-my-pi/pull/14392) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed Claude marketplace plugin MCP servers declaring a sub-second `timeout` (e.g. SAP's `"timeout": 600`) never loading; values below Claude Code's 1000 ms minimum are now ignored with a warning so the default timeout applies ([#12485](https://github.com/can1357/oh-my-pi/issues/12485), [#14574](https://github.com/can1357/oh-my-pi/pull/14574) by [@oleg494](https://github.com/oleg494))
- Fixed automatic retries looping without end when the primary model's cooldown expired mid-retry: the session no longer switches back to the primary while a retry is still in flight, and returns to it on the next prompt ([#14611](https://github.com/can1357/oh-my-pi/pull/14611) by [@MiloMMIN](https://github.com/MiloMMIN))
- Fixed web search providers garbling non-UTF-8 responses; they now decode with the charset declared in `Content-Type` (or a `<meta charset>` tag), the same way fetched pages are ([#15304](https://github.com/can1357/oh-my-pi/pull/15304) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed `openai-models-list` discovery ignoring a flat `max_tokens` output limit on `/v1/models` rows, which pinned such models to the 32K default ([#13062](https://github.com/can1357/oh-my-pi/issues/13062), [#14403](https://github.com/can1357/oh-my-pi/pull/14403) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed long replies dropping lines from scrollback or replaying them duplicated and out of order when status widgets stay taller after a turn or transient HUDs close ([#15820](https://github.com/can1357/oh-my-pi/pull/15820) by [@emmahyde](https://github.com/emmahyde))
- Fixed a stale "Working…" row staying under a focused subagent after it finished while the main session kept running ([#15820](https://github.com/can1357/oh-my-pi/pull/15820))
- Fixed `omp update` failing when a bunfig `minimumReleaseAge` or npmrc `min-release-age` supply-chain cooldown rejects the just-published release; self-update now overrides the cooldown for the pinned version it installs ([#14581](https://github.com/can1357/oh-my-pi/pull/14581) by [@morri-son](https://github.com/morri-son))
- Fixed `agent://<id>` returning a message-result subagent's first result after it completed a parent-requested follow-up; reads now return its latest completed result ([#15707](https://github.com/can1357/oh-my-pi/pull/15707) by [@mg-mg-mg](https://github.com/mg-mg-mg))
- Fixed sloppy edits silently dropping an operator when one `*** Find` was followed by two (e.g. `*** Insert Before` and `*** Replace`); the payload is now rejected with an error naming both and nothing is applied ([#14357](https://github.com/can1357/oh-my-pi/pull/14357) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed a cancelled Python tool install (e.g. `uv tool install`) falling through to `pip` with the aborted signal and leaving the install progress running ([#15750](https://github.com/can1357/oh-my-pi/pull/15750) by [@harshaygadekar](https://github.com/harshaygadekar))
- Fixed auto-learn captures rewriting earlier OpenAI Responses history after a learning tool call, which broke prompt-cache reuse ([#14099](https://github.com/can1357/oh-my-pi/pull/14099) by [@nanbloom001](https://github.com/nanbloom001))
- Fixed `/shake images` leaving the context percentage unchanged; the tokens freed by the removed images are now reported and subtracted from the context meter right away ([#5029](https://github.com/can1357/oh-my-pi/issues/5029), [#14367](https://github.com/can1357/oh-my-pi/pull/14367) by [@F0Rextasy](https://github.com/F0Rextasy))
- Fixed `/fork pane|tab` and Herdr `ctx.ui.openTerminal()` launches failing in panes whose shell is not POSIX (such as Nushell); Herdr launches now type only the path of a self-deleting `/bin/sh` script and no longer ask for POSIX-shell confirmation ([#15262](https://github.com/can1357/oh-my-pi/pull/15262) by [@shgew](https://github.com/shgew))
- Fixed Eval `read("artifact://N")` returning an "Unbounded raw read blocked" notice instead of the text for artifacts over 50 KB that belong to another session, or when the session has no artifacts directory, in JavaScript and Python cells ([#15410](https://github.com/can1357/oh-my-pi/pull/15410) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed cancelling a bash job hard-killing it before its TERM cleanup handlers could run; it now gets up to one second to clean up before termination is forced ([#15709](https://github.com/can1357/oh-my-pi/pull/15709) by [@mg-mg-mg](https://github.com/mg-mg-mg))
- Fixed the transcript collapsing to one line per entry after switching between a subagent and the main session mid-turn when an earlier turn left a tool call without a result ([#12247](https://github.com/can1357/oh-my-pi/issues/12247), [#15466](https://github.com/can1357/oh-my-pi/pull/15466) by [@shgew](https://github.com/shgew))
- Fixed a retried tool losing its transcript card when the view was rebuilt (subagent focus switch, overlay close) while the tool was still running
- Fixed Chrome element handles' `uploadFile()` failing "Node is not a file input element" on labels, chooser triggers and drop zones; it now uploads like `tab.uploadFile()` ([#15918](https://github.com/can1357/oh-my-pi/pull/15918) by [@will-bogusz](https://github.com/will-bogusz))
- Browser `tab.fill` in Chrome sets colour, date, time and range inputs to the given value (it typed `2026-10-12` as `61012-02-02` and left a colour at `#000000`), and refuses a value the input rejects ([#15914](https://github.com/can1357/oh-my-pi/pull/15914) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `uploadFile` on a control that opens `showOpenFilePicker()` hanging the cell until the tab was killed; it now fails at once with a named error ([#15915](https://github.com/can1357/oh-my-pi/pull/15915) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed every later file chooser on a page doing nothing, the user's own clicks in a relay tab included, after browser `uploadFile` clicked a chooser trigger or drop zone ([#15915](https://github.com/can1357/oh-my-pi/pull/15915) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `uploadFile` in Chrome reporting success with no file attached when the element opens no file chooser and nothing on the page reads the dropped files; it now fails and says what to target ([#15919](https://github.com/can1357/oh-my-pi/pull/15919) by [@will-bogusz](https://github.com/will-bogusz))
- Relay mode: when Chrome detaches omp from a tab it drives (a password manager's inline menu loading in the page), the call fails at once saying why and omp reattaches to the same tab, instead of every later call timing out and reopening failing with `No page targets available` ([#15920](https://github.com/can1357/oh-my-pi/pull/15920) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the macOS `computer` tool letting the display sleep and lock in a turn that went 5 minutes without a desktop action; it now keeps the display awake until the turn ends or asks for your answer, then lets it sleep ([#15762](https://github.com/can1357/oh-my-pi/pull/15762) by [@will-bogusz](https://github.com/will-bogusz))

## [18.11.1] - 2026-10-15

### Added

- Added image attachments to single and batch eval `judge()`/`judge_batch()` calls (local paths or embedded images); image judgments skip candidates without image support and fail explicitly instead of dropping images ([#15471](https://github.com/can1357/oh-my-pi/pull/15471) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Added a job tree to `/jobs`, `/jobs full` and the jobs pill's sheet, in the terminal UI and over ACP: subagents' background jobs now appear nested under the task that runs them, with the busiest branches listed first; only your own jobs offer Cancel ([#15854](https://github.com/can1357/oh-my-pi/pull/15854) by [@H4vC](https://github.com/H4vC))
- Added `ctx.ui.getEditorComponent()` so extensions can wrap the active custom editor factory instead of replacing it ([#8655](https://github.com/can1357/oh-my-pi/pull/8655) by [@jovi-tsx](https://github.com/jovi-tsx))

### Changed

- Reduced memory used by bundled model catalog data in standalone and npm installs ([#15876](https://github.com/can1357/oh-my-pi/pull/15876) by [@iliaal](https://github.com/iliaal)).

### Fixed

- Fixed `/shake` and automatic shake leaving old transcript rows in native scrollback or obscuring the start of a response beside the Todo HUD ([#15877](https://github.com/can1357/oh-my-pi/issues/15877)).
- Fixed `write` making Rust source files beginning with `#![...]` executable instead of preserving their permissions ([#15858](https://github.com/can1357/oh-my-pi/issues/15858)).
- Fixed the startup status bar preview showing a previous session's model instead of the default model ([#15865](https://github.com/can1357/oh-my-pi/issues/15865)).
- Fixed `length`-stop recovery with a lowered `compaction.thresholdTokens` counting the discarded output against the threshold, so a reasoning-only cut compacted without the retry hint and a truncated answer was discarded instead of kept ([#15870](https://github.com/can1357/oh-my-pi/issues/15870))
- Fixed `read` on a directory showing `(empty directory)` when the directory itself is unreadable, and silently omitting subdirectories it cannot list; it now errors for an unreadable root and marks unreadable subdirectories `[unreadable: …]` ([#15769](https://github.com/can1357/oh-my-pi/issues/15769)).
- Fixed isolated tasks losing the commits of a submodule added inside the isolation, leaving the merged checkout pinned to an unreachable commit ([#15459](https://github.com/can1357/oh-my-pi/pull/15459))
- Fixed isolated task startup hanging or detaching an unrelated checkout when `.gitmodules` lists a submodule path that is absolute or contains `.`/`..` ([#15459](https://github.com/can1357/oh-my-pi/pull/15459))
- Fixed `/live` and Ctrl+L starting live mode while the composer microphone was still loading its recognizer, which opened a second recorder and dictated into the hidden editor ([#15759](https://github.com/can1357/oh-my-pi/pull/15759))
- Fixed images in the transcript not opening their file; their placeholders and image chips now link to it ([#15872](https://github.com/can1357/oh-my-pi/pull/15872) by [@H4vC](https://github.com/H4vC))
- Fixed print mode returning success after length-stop recovery gave up; it now waits for the session to settle before choosing its exit code ([#15732](https://github.com/can1357/oh-my-pi/pull/15732) by [@nick-maderight](https://github.com/nick-maderight))
- Fixed browser `tab.click("text/…")` passing over a match a scroll container shows only a narrow strip of and clicking a later duplicate instead ([#15792](https://github.com/can1357/oh-my-pi/pull/15792) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/advisor` status waiting on usage checks; it now renders immediately with cached quota data and refreshes usage in the background ([#15780](https://github.com/can1357/oh-my-pi/pull/15780) by [@mvid](https://github.com/mvid))
- Fixed task agents silently skipping `autoload-skills` entries for skills added after the session started ([#15723](https://github.com/can1357/oh-my-pi/pull/15723) by [@shyamsivakumar](https://github.com/shyamsivakumar))
- Fixed changed `initOptions` in `lsp.json` not applying when a new session reused an idle shared language server ([#15645](https://github.com/can1357/oh-my-pi/pull/15645) by [@mottopanikeiku](https://github.com/mottopanikeiku); [#15535](https://github.com/can1357/oh-my-pi/issues/15535))
- Fixed wake completions falsely reporting no output when the agent already messaged its owner over IRC ([#15834](https://github.com/can1357/oh-my-pi/pull/15834) by [@mg-mg-mg](https://github.com/mg-mg-mg)).
- Fixed a steered service readiness wait leaving the daemon broker polling until `ready.timeout`; the abandoned wait is now cancelled ([#15656](https://github.com/can1357/oh-my-pi/pull/15656))
- Fixed Cursor `;`-separated reads returning an image part's bytes as text ([#15635](https://github.com/can1357/oh-my-pi/pull/15635))
- Fixed auto-compaction ignoring `retry.waitForUsageReset` and abandoning the last compaction method on a provider-stated usage-limit reset past `retry.maxDelayMs` ([#15313](https://github.com/can1357/oh-my-pi/pull/15313))
- Fixed advisor compaction dropping the kept latest turn when the native compaction had to stop before it ([#15712](https://github.com/can1357/oh-my-pi/pull/15712))
- Fixed tool-approval steering: a message typed while viewing a subagent now steers the main session awaiting the approval, the message that denied a call is delivered ahead of older queued steers, and an equal-looking later steer no longer answers a new approval ([#15642](https://github.com/can1357/oh-my-pi/pull/15642))
- Fixed workpool item errors cancelling the entire batch; workers now continue with remaining items and report each result separately ([#15860](https://github.com/can1357/oh-my-pi/issues/15860)).
- Fixed image attachments with uppercase MIME types being dropped; supported image MIME types are now matched case-insensitively ([#15765](https://github.com/can1357/oh-my-pi/pull/15765) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Fixed ordinary Bash commands emitting an ignored-readiness warning for placeholder-only `ready` fields, while preserving warnings for log/port conditions and service validation ([#15629](https://github.com/can1357/oh-my-pi/pull/15629) by [@nqrwhal](https://github.com/nqrwhal)).
- `openai-models-list` discovery reads the output limit from `top_provider.max_completion_tokens` (OpenRouter-shaped catalogs such as ModelRelay), so a bundled reference with a larger limit no longer makes requests the provider rejects ([#15652](https://github.com/can1357/oh-my-pi/pull/15652) by [@shanev](https://github.com/shanev))
- Fixed saved session history being replaced by incomplete rewrites after asynchronous disk write failures ([#15588](https://github.com/can1357/oh-my-pi/pull/15588) by [@jiwangyihao](https://github.com/jiwangyihao)).
- Fixed the `read` tool description inviting `:img` on PNG paths: it now says `:img` only rasterizes SVG/SVGZ files and raster images need no selector, and the `:img` error on a raster file says to read it without the selector ([#15671](https://github.com/can1357/oh-my-pi/pull/15671) by [@nick-maderight](https://github.com/nick-maderight))
- Corrected the `ast_grep` truncated-result advice to suggest `skip` pagination or narrowing instead of `increase limit`, which the tool schema does not accept ([#15532](https://github.com/can1357/oh-my-pi/issues/15532), [#15543](https://github.com/can1357/oh-my-pi/pull/15543) by [@peda-cos](https://github.com/peda-cos)).
- Fixed Cursor sessions with many MCP tools compacting unnecessarily or pausing automatic maintenance despite ample free context ([#15815](https://github.com/can1357/oh-my-pi/issues/15815)).
- Fixed switching a session or advisor to Cursor still counting the previous model's tool schemas toward context usage and compaction ([#15815](https://github.com/can1357/oh-my-pi/issues/15815)).
- Fixed todo reminders continuing the agent when the `todo` tool is disabled ([#12589](https://github.com/can1357/oh-my-pi/pull/12589) by [@anthonyrisinger](https://github.com/anthonyrisinger)).
- Fixed JS eval `completion()` handles created in one cell never resolving in a later cell, which left `wait(handles, { timeout })` hanging past its timeout ([#15756](https://github.com/can1357/oh-my-pi/issues/15756)).
- Closed `read :raw` line ranges now return only the requested content, and newline-terminated files report their actual line count ([#15810](https://github.com/can1357/oh-my-pi/issues/15810)).
- Fixed `/review` PR file assignments by including exact per-file diff URLs and preserving 1-based indexes across excluded files ([#15463](https://github.com/can1357/oh-my-pi/pull/15463) by [@tkossak](https://github.com/tkossak))
- Fixed image attachments with uppercase MIME types being dropped; supported image MIME types are now matched case-insensitively ([#15765](https://github.com/can1357/oh-my-pi/pull/15765) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy))
- Fixed `grep` and `ast_grep` returning no matches for a `path` glob that names directories, such as `src/{api,web}` or `src/we?`; matched directories are now searched recursively like a plain directory path, so `src/*` also searches files in `src`'s subdirectories ([#15760](https://github.com/can1357/oh-my-pi/issues/15760))
- Fixed a structured `display()` value in an Eval cell appearing twice in the TUI and collab view, as text in the cell box and again as the JSON tree; it now shows once, as the tree, while the model still sees the text ([#10778](https://github.com/can1357/oh-my-pi/issues/10778), [#12730](https://github.com/can1357/oh-my-pi/pull/12730) by [@F0Rextasy](https://github.com/F0Rextasy))
- `omp auth-gateway serve` now bounds its broker-backed session cache instead of growing with every distinct client session ([#15841](https://github.com/can1357/oh-my-pi/issues/15841)).
- Fixed the run ending when a reasoning model stops with only a signed thinking block and no reasoning text (seen with Gemini 4 via OpenRouter); the agent now continues it like any other thinking-only stop ([#15837](https://github.com/can1357/oh-my-pi/issues/15837))
- Fixed `openai-models-list` discovery ignoring a model's top-level `max_output_tokens` / `max_completion_tokens`, which let gateway models inherit an output cap as large as the whole context window and send oversized `max_completion_tokens` ([#15811](https://github.com/can1357/oh-my-pi/issues/15811))
- Fixed the standalone binary crashing with `Settings not initialized` when resuming or starting a TUI session with an extension whose dependencies clear `require.cache` (e.g. `request-promise` via `pi-messenger-bridge`) ([#15799](https://github.com/can1357/oh-my-pi/issues/15799))
- Python Eval displays preserve integers outside JavaScript's safe range as decimal strings in structured JSON instead of silently rounding them ([#15847](https://github.com/can1357/oh-my-pi/issues/15847)).
- Loop-watchdog stalls while Mnemopi truncates the recall query for compaction or background first-turn recall are now logged under `mnemopi.recall` instead of `unknown` ([#15413](https://github.com/can1357/oh-my-pi/pull/15413) by [@jaredlyon](https://github.com/jaredlyon)).
- Clarified the `/session pin` description: it pins a stored OAuth account to the current provider for this session only ([#15479](https://github.com/can1357/oh-my-pi/pull/15479) by [@iacore](https://github.com/iacore))
- Fixed `/jobs` doing nothing in a focused subagent view: it now lists that subagent's own background jobs, as does the jobs pill's sheet, without a way to cancel them; `/jobs kill` still requires returning to the main session ([#15161](https://github.com/can1357/oh-my-pi/pull/15161) by [@yuzu-octopus](https://github.com/yuzu-octopus))
- Fixed a suspended JavaScript Eval cell resolving `artifact://` and `local://` paths against the session directories of another cell that started while it was awaiting ([#15409](https://github.com/can1357/oh-my-pi/pull/15409) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `read` ignoring JSON and JSONL `?q=` filters and pagination for `local://` and `artifact://` files ([#15767](https://github.com/can1357/oh-my-pi/issues/15767)).
- Agents can now read saved context notes without accidentally clearing them ([#15748](https://github.com/can1357/oh-my-pi/pull/15748) by [@Komzpa](https://github.com/Komzpa))
- Fixed startup without an explicit model picking an unrelated authenticated provider instead of the first available model in the configured default fallback chain ([#15781](https://github.com/can1357/oh-my-pi/pull/15781) by [@mvid](https://github.com/mvid))

## [18.11.0] - 2026-10-14

### Added

- Added a microphone button beside Send in Tern: click to record, click Stop to finish, then review and submit the transcription yourself. Clicking while it says **Starting…** cancels a slow first model load ([#15759](https://github.com/can1357/oh-my-pi/pull/15759) by [@daaximus](https://github.com/daaximus)).
- Added local Nemotron streaming dictation: words appear while you speak, and the microphone waits for the recognizer to be ready before recording ([#15759](https://github.com/can1357/oh-my-pi/pull/15759) by [@daaximus](https://github.com/daaximus)).
- Added agent frontmatter `structured: true`: that agent's task spawns keep the `yield` tool and its `output` schema validation while `task.structured` is off ([#15717](https://github.com/can1357/oh-my-pi/pull/15717) by [@alphastorm](https://github.com/alphastorm))
- The composer stays usable while a tool approval is pending: sending a message denies the call and steers the turn with it, so the agent knows why it was denied ([#15642](https://github.com/can1357/oh-my-pi/pull/15642) by [@H4vC](https://github.com/H4vC))
- Session entries record which omp build wrote them, so a transcript shows whether a fix was live even in a session left open across an upgrade: the version, plus commit, branch, and uncommitted-diff hash when run from a source checkout, and `OMP_BUILD_LABEL` when set. `/session` lists the builds that wrote the session ([#15680](https://github.com/can1357/oh-my-pi/pull/15680) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- The in-composer tool approval prompt summarizes the command, path, or content to one row so the composer keeps its room; `Ctrl+O` shows them in full ([#15642](https://github.com/can1357/oh-my-pi/pull/15642) by [@H4vC](https://github.com/H4vC))
- Background task guidance now lives in the Task tool description (and in same-name extension replacements that delegate to Task) instead of being repeated in every spawn acknowledgment ([#15477](https://github.com/can1357/oh-my-pi/pull/15477) by [@iliaal](https://github.com/iliaal))
- The Auto-Promote Context and Retry Model Fallback settings now state that they are independent; turn off Retry Model Fallback (`retry.modelFallback`) to stop `retry.fallbackChains` model switches ([#15636](https://github.com/can1357/oh-my-pi/issues/15636))

### Fixed

- Fixed browser `tab.click("text/…")` timing out when the match was below the fold or the tab was in the background ([#14864](https://github.com/can1357/oh-my-pi/pull/14864) by [@alnaggar-dev](https://github.com/alnaggar-dev), [#15496](https://github.com/can1357/oh-my-pi/pull/15496) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser clicks the page never received, such as on a disabled control or inside an `inert` subtree, reporting success; the call now fails saying the browser did not deliver the click ([#15496](https://github.com/can1357/oh-my-pi/pull/15496) by [@will-bogusz](https://github.com/will-bogusz))
- `tab.ariaSnapshot()` no longer prints the value of a password field; it shows one bullet per character, as `tab.observe()` and the screen do, so a typed or browser-autofilled password stays out of the model's context ([#15502](https://github.com/can1357/oh-my-pi/pull/15502) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed project discovery loading plugins, `SYSTEM.md`, rules, context files, and skills from a `.omp` at a shared temporary root (`/tmp`, `/var/tmp`, the temp dir) above an unanchored working directory, or, when `HOME` is overridden, from another account's `~/.omp` outside the working directory's git repository ([#15719](https://github.com/can1357/oh-my-pi/pull/15719) by [@alphastorm](https://github.com/alphastorm))
- Fixed browser `tab.text()` and `tab.html()` (and the same calls on a frame) throwing when called without a selector; they now read the page body on Chrome, Tern and cmux ([#15599](https://github.com/can1357/oh-my-pi/pull/15599) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed skill-description compression re-sending the same smol-model requests every session for a skill whose compressed answer was rejected (over 12 words or 160 characters) or cut off at the token limit; that model is no longer asked again for that skill (a newly selected smol model is), and compressions still running at exit get up to 4 seconds to save ([#13291](https://github.com/can1357/oh-my-pi/issues/13291), [#15720](https://github.com/can1357/oh-my-pi/pull/15720) by [@alphastorm](https://github.com/alphastorm))
- Fixed the macOS `computer` tool keeping the display awake for the rest of the session after a native call hung; the call's timeout or closing the session now lets it sleep ([#15414](https://github.com/can1357/oh-my-pi/pull/15414) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed an agent definition whose `tools` value names no tool (`tools: ""`, a number, a list without strings) getting every default built-in tool; it now gets none, like `tools: []` ([#15718](https://github.com/can1357/oh-my-pi/pull/15718) by [@alphastorm](https://github.com/alphastorm))
- Fixed `page.waitForNetworkIdle` in a browser `run` timing out on a request an earlier `run` started ([#15495](https://github.com/can1357/oh-my-pi/pull/15495) by [@alnaggar-dev](https://github.com/alnaggar-dev) and [@will-bogusz](https://github.com/will-bogusz))
- Fixed a tab that a relay page opens over its own CDP session (`Target.createTarget`) landing in a separate Chrome window with `newWindow`, under an id omp could not attach to, activate or close; it now opens as a relay tab in that page's browser ([#15494](https://github.com/can1357/oh-my-pi/pull/15494) by [@alnaggar-dev](https://github.com/alnaggar-dev) and [@will-bogusz](https://github.com/will-bogusz))
- Fixed an Anthropic refusal fallback redeeming its fallback credit with an outdated system prompt and tools after switching models; it now sends a fresh request ([#15702](https://github.com/can1357/oh-my-pi/pull/15702) by [@H4vC](https://github.com/H4vC))
- Fixed OpenAI/Codex auto-compaction failing with "Remote compaction input exceeds the context window" after a turn's final response pushed history past the window; native compaction now compacts the history before the kept recent turns, which stay in context as-is ([#15712](https://github.com/can1357/oh-my-pi/pull/15712) by [@H4vC](https://github.com/H4vC))
- Fixed `omp commit`, `/git`, and other agent commits skipping the signature when Git's `commit.gpgsign` is enabled; they now sign with the configured key, and a signing failure leaves HEAD unchanged ([#14810](https://github.com/can1357/oh-my-pi/issues/14810))
- Fixed rejected `task` calls appearing successful to SDK hosts instead of reporting a tool error ([#15573](https://github.com/can1357/oh-my-pi/issues/15573))
- Fixed `read` claiming regenerated images were identical when their pixels changed at the same path ([#15668](https://github.com/can1357/oh-my-pi/issues/15668))
- Fixed SDK embedders leaking every disposed `AgentSession` that owned its MCP manager, so long-lived processes that create and dispose many sessions grew memory without bound ([#15386](https://github.com/can1357/oh-my-pi/issues/15386))
- Fixed retry model fallback stopping at a fallback model whose provider is outside a subagent's `task.agentAccountPools` pool; that model is now skipped and the next fallback model is tried ([#15423](https://github.com/can1357/oh-my-pi/issues/15423))
- Fixed the system prompt's `## MCP Server Instructions` section following MCP connection order, so a server connecting late or reconnecting no longer reorders it and rewrites the prompt cache; servers are now listed by name ([#15705](https://github.com/can1357/oh-my-pi/issues/15705))
- Fixed `read` reporting an HTTP 204 No Content response as a failed fetch; it now returns an empty successful read ([#15667](https://github.com/can1357/oh-my-pi/issues/15667))
- Fixed `/mcp reauth` failing with `Could not discover OAuth endpoints` when a server's 401 challenge is a bare `Bearer resource_metadata="…"`; the advertised protected-resource metadata URL is now used ([#15690](https://github.com/can1357/oh-my-pi/issues/15690))
- Fixed extension `agent_end` events reporting a background-job wait as a scheduled continuation; they now carry `awaitingAsyncWork: true` alongside `willContinue` ([#15348](https://github.com/can1357/oh-my-pi/issues/15348))
- Fixed auto-compaction waiting out provider retry delays longer than `retry.maxDelayMs` (e.g. a 16-hour `retry-after`); it now tries the next configured method or reports the failure ([#15311](https://github.com/can1357/oh-my-pi/issues/15311))
- Fixed `read skill://<name>` for a name no loaded skill owns hanging for the rest of the turn while an MCP server was still connecting or reconnecting; it now reports `Unknown skill` after at most 5 seconds ([#15648](https://github.com/can1357/oh-my-pi/issues/15648))
- Fixed `/new` ignoring "Start in Plan Mode" (`plan.defaultOnStartup`): the new session now starts in plan mode like the first one ([#15627](https://github.com/can1357/oh-my-pi/issues/15627))
- Fixed Cursor models' Read on an image file returning the file's raw bytes as text; Read now loads the image, and Cursor's text-only Read frame gets a short image note instead of the bytes ([#15630](https://github.com/can1357/oh-my-pi/issues/15630))
- Fixed Mermaid diagrams showing `&lt;`, `&gt;`, `&amp;`, and `#quot;` literally inside labels instead of `<`, `>`, `&`, and `"` ([#15619](https://github.com/can1357/oh-my-pi/issues/15619))
- Fixed background job results already consumed by an eval `agent()` handle's `wait()` being re-injected as one `async-result` follow-up when the cell ran past the 5-minute job retention window ([#15625](https://github.com/can1357/oh-my-pi/issues/15625))
- Fixed `/tan` missing the parent's prompt cache: it advertised the parent's `xd://` tools as top-level tools and dropped `ask`, so its tool list no longer matched ([#15578](https://github.com/can1357/oh-my-pi/issues/15578))
- Fixed forks and reloaded sessions missing the prompt cache after a compaction in a session with `eval` history ([#15695](https://github.com/can1357/oh-my-pi/issues/15695))
- Fixed compiled-binary extensions importing `@oh-my-pi/pi-tui` subpaths such as `terminal-capabilities`, `chat/svg-figure` or `theme/index` loading a second copy from their own `node_modules` instead of sharing the host's terminal, theme and figure state ([#15659](https://github.com/can1357/oh-my-pi/issues/15659))
- Fixed marketplace plugins that keep their version in `.claude-plugin/plugin.json` never being reported by `omp plugin upgrade` or auto-updated; for plugins shipped inside the marketplace, `plugin.json`'s version now also takes precedence over the catalog entry's, as in Claude Code ([#15585](https://github.com/can1357/oh-my-pi/issues/15585))
- Fixed a steer (queued user or peer message) waiting behind a `bash` service's readiness wait (`name` + `ready`) for up to `ready.timeout`; the call now returns early with the service still starting, inspectable via `proc://<name>` ([#15653](https://github.com/can1357/oh-my-pi/issues/15653))
- Fixed `omp install`/`omp plugin install`, `upgrade`, `uninstall` and `doctor --fix` failing with `Executable not found in $PATH: "bun"` for npm and Git plugins on machines without Bun installed, such as standalone-binary installs ([#15480](https://github.com/can1357/oh-my-pi/issues/15480))
- Fixed `/plugins enable` and `/plugins disable` in the TUI not refreshing skills, commands, task agents and MCP servers until a reload, and rejecting npm plugins ([#15383](https://github.com/can1357/oh-my-pi/issues/15383))
- Fixed local memory injection and `learn` using the `Settings` directory instead of the session's project directory, so SDK hosts sharing one `Settings` across projects injected another project's lessons and never the project's consolidated summary; sharpshooter memory follows the session directory too ([#15375](https://github.com/can1357/oh-my-pi/issues/15375))
- Fixed ACP bash approvals ignoring `bash.patterns`, and an earlier "Always allow" letting critical commands such as `rm -rf /` run without a prompt ([#15473](https://github.com/can1357/oh-my-pi/issues/15473))
- Fixed hashline edits silently dropping the tail of a line that `read` or `grep` had cut at the column limit; such an edit is now refused until a `:raw` read shows the full line ([#15649](https://github.com/can1357/oh-my-pi/issues/15649))
- Fixed isolated tasks failing on linked worktrees with initialized recursive submodules and leaving updated submodule pins unreachable after cleanup ([#15457](https://github.com/can1357/oh-my-pi/issues/15457))
- Fixed `/tan` missing the parent's prompt cache by advertising `xd://` tools top-level and omitting `ask` ([#15578](https://github.com/can1357/oh-my-pi/issues/15578)).

## [18.10.4] - 2026-10-13

### Added

- Extensions can observe and answer the interactive plan review, including refinement feedback and save-and-quit ([#14250](https://github.com/can1357/oh-my-pi/pull/14250) by [@rlfleming93](https://github.com/rlfleming93))
- Added opt-in `omp gc --compress` (or `gc.compress`), which stores sessions idle for `gc.compressAfterDays` (default 7) with filesystem transparent compression (APFS, NTFS); they stay resumable and searchable ([#15600](https://github.com/can1357/oh-my-pi/pull/15600) by [@wolfiesch](https://github.com/wolfiesch))
- Extensions can reopen a dismissed plan review while the session is idle (`ctx.openPlanReview()`) and pick the execution tier on `ctx.resolvePlanReview` (`input.role`); `plan_review_requested` now reports the slider's tiers ([#15552](https://github.com/can1357/oh-my-pi/pull/15552) by [@Shadorain](https://github.com/Shadorain))

### Changed

- Tool approval prompts now replace the composer like `ask`, show one row per detail, and approve with `Ctrl+Enter` (or `Ctrl+Q`) instead of `Enter` ([#15548](https://github.com/can1357/oh-my-pi/pull/15548) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed late completion probes rewinding resumed conversations and stale history scans lowering parked subagent costs ([#15594](https://github.com/can1357/oh-my-pi/pull/15594) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Fixed `read.renderMarkdown` having no effect on plain-file reads: inline read previews now render Markdown files as formatted Markdown instead of numbered source ([#15007](https://github.com/can1357/oh-my-pi/issues/15007)).
- Fixed Claude refusing every turn (`reasoning_extraction`) in a session snapcompacted under Codex, Grok or another reasoning model, after a switch or resume; Claude turns, `/btw`, `/handoff` and compaction now read a reasoning-free copy of the archive ([#15436](https://github.com/can1357/oh-my-pi/pull/15436) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the project-shared browser (headless or headed) reopening every page its previous run left open whenever it relaunched (after a crash, an out-of-memory kill, a normal stop, or a restart from `omp ps`); no session owned those pages, so they were never closed and piled up across restarts. Detaching it through `proc://<name>/mode`, which relaunched it the same way, is now refused ([#15561](https://github.com/can1357/oh-my-pi/pull/15561) by [@eggpeat](https://github.com/eggpeat))
- Fixed `omp models --json` reporting a scheduled model's superseded price in `cost`; it reports the price in force, such as DeepSeek V4 Pro's $0.30 / $1.20 card since 2026-09-14 ([#15620](https://github.com/can1357/oh-my-pi/pull/15620) by [@eggpeat](https://github.com/eggpeat))

### Removed

- Removed Codex Code Mode and its `providers.openai-codex.codeMode` / `providers.openai-codex.codeModeDirectTools` settings; Codex models always use the full direct tool surface.

## [18.10.3] - 2026-10-12

### Added

- Added `task.agentSoftRequestBudget` to give named subagents their own soft request budget, so a long-running agent can get more requests (or `0` for no guard) while scout, sonic and other agents keep theirs ([#15419](https://github.com/can1357/oh-my-pi/pull/15419) by [@will-bogusz](https://github.com/will-bogusz))
- Added `o200k` as a `tokenizer` value for custom models and overrides in `models.yml` ([#15447](https://github.com/can1357/oh-my-pi/pull/15447) by [@will-bogusz](https://github.com/will-bogusz))

### Changed

- Sized snapcompact archives for Claude 4.7+ and GPT-5.5 to 6.1 (gpt-6-astra included) at each frame's measured price instead of at least 5,024 tokens, so Codex archives can hold up to 1.7× as many frames when the room under the compaction trigger is the limit ([#15442](https://github.com/can1357/oh-my-pi/pull/15442) by [@will-bogusz](https://github.com/will-bogusz))
- Enabled sibling subagent prompt-cache sharing for Muse Code's Spark 1.3, Wonder 1.0, and Wonder Full 1.0 variants while keeping their conversations separate ([#15467](https://github.com/can1357/oh-my-pi/pull/15467) by [@iliaal](https://github.com/iliaal), based on [#15285](https://github.com/can1357/oh-my-pi/pull/15285) by [@YueyuHoshizora](https://github.com/YueyuHoshizora))
- Reduced tool-result tokens by omitting subsecond bash timing and redundant task size metadata ([#15468](https://github.com/can1357/oh-my-pi/pull/15468) by [@iliaal](https://github.com/iliaal); [#15265](https://github.com/can1357/oh-my-pi/issues/15265); based on [#15284](https://github.com/can1357/oh-my-pi/pull/15284) by [@YueyuHoshizora](https://github.com/YueyuHoshizora))
- On the official Anthropic and Codex endpoints, snapcompact archives may carry up to 12 MB of frames instead of 3 MB, Anthropic requests keep up to 600 images (100 on 200k-window models) instead of 90, and Codex requests up to 2,000 instead of 200; custom base URLs, including Anthropic requests rerouted by `ANTHROPIC_BASE_URL` or Foundry's `FOUNDRY_BASE_URL`, keep the previous limits and no longer get Anthropic's 24 MB inline image byte limit ([#15434](https://github.com/can1357/oh-my-pi/pull/15434) by [@will-bogusz](https://github.com/will-bogusz))

### Fixed

- Fixed `snapcompact.toolResults` re-sending each large tool result as images a turn after it went out as text, which broke the prompt cache and Anthropic signed thinking every turn; results are now imaged from their first send, and `read` results stay text unless the model is known to edit exactly from images (Opus 5.5+) ([#14249](https://github.com/can1357/oh-my-pi/pull/14249) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed compaction on Claude sessions with thinking sometimes keeping about half the recent history `compaction.keepRecentTokens` asks for, because each kept turn was counted at its signature's size ([#15446](https://github.com/can1357/oh-my-pi/pull/15446) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed retry fallback rejecting a model with a smaller window by charging it the reasoning the active model's provider usage replayed, and the output cap charging reasoning a cold Responses session leaves out of its first request ([#15447](https://github.com/can1357/oh-my-pi/pull/15447) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed anonymized session exports losing whether bash timing was shown ([#15468](https://github.com/can1357/oh-my-pi/pull/15468) by [@iliaal](https://github.com/iliaal))
- Added `omp --restore <session>`: resumes a session like `--resume`, then goes on with what its last process left unfinished when it crashed or was killed, both the interrupted turn and the subagents it was running (their results reach the parent as usual); Tern's session daemon now restarts omp with it after a crash
- Kept private prompt-cache routing keys out of shared sessions and HTML exports ([#15467](https://github.com/can1357/oh-my-pi/pull/15467) by [@iliaal](https://github.com/iliaal))

## [18.10.2] - 2026-10-12

### Added

- Added `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` support: set it to stop Anthropic requests sending experimental beta fields that a company `ANTHROPIC_BASE_URL` gateway rejects, such as the Sonnet 5.5 `thinking.adaptive.block_binding` 400 ([#15458](https://github.com/can1357/oh-my-pi/pull/15458) by [@H4vC](https://github.com/H4vC))
- Added the `task.structured` setting (default off) for structured task results: when on, the task tool accepts `outputSchema`/`schemaMode` and subagents return results through `yield` as before

### Changed

- Subagents spawned by the task tool now return their final message as plain text, with no `yield` tool, output schemas, or "Submit Result" fields; eval `agent()`/workpool spawns still return structured results
- In Tern, a backgrounded `bash` command or `eval` cell keeps filling its own card with live output (In background, with a running clock) and settles it with the job's outcome, Cancelled when the job is killed; `wait` lists each job on one line (type, id, label, duration) instead of repeating its output
- ACP clients now see a backgrounded call's job output stream into its tool call, which settles completed or failed with the job

### Fixed

- Fails unstructured task runs that conclude without a final message
- Background task cards no longer stop updating once the agent ends its turn while the task is still running
- Transparent images the model receives (small icons, oversized screenshots) keep their transparency instead of turning into a black square, and resized edges no longer pick up a dark fringe

## [18.10.1] - 2026-10-12

### Added

- Added a Copy button that leads the turn footer under an answer in Tern (`⧉ · 2m13s · 71K tok · $0.85 this turn`, in place of the clock), which copies that answer

### Changed

- Running agents and background jobs in Tern now share one compact counter over the composer (an icon and a count each, the words on hover) instead of two "N running" pills; each count still opens its own sheet
- In Tern, `/session pin` and `/usage reset` open the same picker sheet as the other small selectors (the active account checked, a confirm strip before a reset is spent, unusable accounts dimmed with the reason); the thinking level picker shows each level's depth as a meter, the plugin and queue mode pickers use badges (version, installed, scope, recommended) and plain-language names instead of bracketed text, and the theme picker no longer repeats "(current)" beside its check
- In Tern, the text editor an extension opens (and the ask tool's custom answer and note) is now a sheet in the composer's place: the title over its details, the text written straight on the sheet, and Open in editor, Cancel and Submit buttons whose keys show in their tooltips instead of a keycap hint row

### Fixed

- Fixed `grep` on a single file showing in Tern as separate boxed snippets with no file row or syntax colors; it now looks the same as a `grep` over a directory

## [18.10.0] - 2026-10-12

### Added

- Added `/fork` support for creating a new Tern pane while a turn is streaming, preserving the original session
- Added `omp session pack`, `omp session unpack` and `omp session moved` to move a session with its artifacts to another machine and continue it there; resuming the copy left behind forks it instead of continuing it
- Added `omp auth export` and `omp auth import` to carry model sign-ins to another machine
- Added hiding a pending `ask` question without answering it: `Alt+H` (`app.ask.hide`) or the Hide button in Tern collapses the dialog to one line; the same key, `Enter`, or Show brings it back ([#15400](https://github.com/can1357/oh-my-pi/pull/15400) by [@H4vC](https://github.com/H4vC))

### Changed

- Local IPC endpoints (daemon broker, LSP mux, IDA hosts, text prediction, `omp stream`, Collab discovery, local model workers) now run on a native transport: owner-only on every platform, including Windows named pipes; on Windows, daemons started by an older omp are not reused, so close older sessions after upgrading.
- Output hidden behind an open `ask` dialog, command report or todo list now reaches terminal scrollback once it closes, rather than while it is still open ([#15405](https://github.com/can1357/oh-my-pi/pull/15405) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed every session loading its own copy of the local mnemopi embedding model and keeping it in memory until exit; one server per model is shared across sessions and exits after 15 idle minutes ([#9908](https://github.com/can1357/oh-my-pi/issues/9908))
- Fixed the first-use mnemopi embedding-model download never completing for sessions shorter than the download; it now finishes in the shared embedding server after the session exits ([#10240](https://github.com/can1357/oh-my-pi/issues/10240))
- Fixed `RpcClient.stop()` occasionally waiting forever because the agent process was never signaled.
- Fixed blank rows opening under the input after an `ask` dialog, command report or todo list closed in a session that had filled the screen; the transcript now refills the screen ([#15405](https://github.com/can1357/oh-my-pi/pull/15405) by [@H4vC](https://github.com/H4vC))
- Fixed blank rows appearing between the last paragraphs of a streamed answer when the turn ended ([#15405](https://github.com/can1357/oh-my-pi/pull/15405) by [@H4vC](https://github.com/H4vC))

## [18.9.2] - 2026-10-11

### Fixed

- Improved responsiveness when adding assistant text after tool calls in long transcripts.
- Fixed `apply_patch` handling of context-free hunks when the target text appears multiple times.
- Fixed `find` filename ranking and sketch scoring with judge endpoints that limit the number of questions per request.
- Fixed `omp gc --apply` leaving temporary session files after an interrupted save.
- Fixed `omp auth-gateway serve` handling of OpenRouter routing variants such as `:floor` and `:nitro`.
- Improved validation errors for `computer` helpers with missing or non-string text arguments by identifying the helper and argument involved.
- Fixed `/tan` forks incorrectly inheriting the parent task's subagent spending while preserving token counts.
- Fixed `omp://` documentation links so they open the corresponding files in source checkouts.
- Fixed bare model IDs in `models.yml` incorrectly resolving to auto-discovered Ollama, llama.cpp, or LM Studio providers.
- Added warnings when configured Ollama, llama.cpp, or LM Studio endpoints cannot be reached, identifying the relevant environment variable.

## [18.9.1] - 2026-10-11

### Added

- Added `supportsThinkingBindingControls` to Bedrock `compat` in `models.yml`, so a Bedrock gateway or region that rejects Claude thinking-binding controls can turn them off ([#15316](https://github.com/can1357/oh-my-pi/pull/15316) by [@harshaygadekar](https://github.com/harshaygadekar))

## [18.9.0] - 2026-10-11

### Added

- Added browser target discovery and control, allowing agents to list the user's available pages and operate an already-open Tern browser block instead of opening a new view.
- Added the `ctx.annotations` extension API for submitting and collecting `/annotate` feedback on text and diffs.
- Added configurable Extra Context Files under `/settings` → Context, allowing custom instruction filenames without editing YAML.
- Added optional composer predictions via `composer.predictions`, which suggest the user's next message as ghost text after each turn and support Tab or Right to accept the suggestion. Predictions use an additional model request and are included in session usage and `/stats`.
- Added structured async job metadata exposing native job status and child-agent identity alongside the job ID.
- Enhanced `tui.autoGraph: smart` with data-aware chart recommendations, including labels, grouping, ordering, shading, reference rows, measure direction, and suitable chart types.
- Added `retry.fallbackOn` to restrict model fallback to quota errors (`usage-limit`) or to non-quota errors (`except-usage-limit`), while retaining `any` as the default.
- Added `omp usage reset` commands to list saved Codex and Claude rate-limit resets and redeem a selected reset from the CLI, scripts, or auth-broker clients.
- Added warnings for saved Codex and Claude resets that are nearing expiry, including affected accounts and redemption targets; interactive sessions also show a one-time conversation warning.
- On macOS, the `computer` tool now keeps the display awake while operating and reports when the screen is locked or asleep.
- Tern browser open results now indicate when a page is not currently visible, helping agents direct users to hidden picture-in-picture or omp-tab views.

### Changed

- Improved `computer.window()` failure messages by listing open windows grouped by application, with the requested application shown first.
- Standalone binary updates and installers now use Stencil's build service with SHA-256 verification; recent updates use substantially smaller verified patches, and `--binary --ref` accepts release tags.
- After an omp upgrade, an unused older browser relay started by omp is automatically replaced on the next browser call so relay fixes take effect without manual shutdown.
- Saved Codex and Claude resets in non-interactive sessions are now automatically redeemed when they are about to expire, unless `autoRedeem: no` is configured.
- Background Claude reset salvage now checks only accounts with eligible usage, reducing unnecessary usage-limit traffic.
- Reasoning provenance is preserved when `/btw` answers are promoted or turns are moved, preventing provider summaries from being sent as model-generated reasoning.

### Fixed

- Fixed unconfigured judge roles incorrectly falling back to a Google Vertex Claude model instead of the configured `tiny`, `smol`, or `default` models.
- Fixed `omp --resume -p` continuing stale todos instead of printing the answer and exiting.
- Fixed `/btw`, IRC, and composer-prediction requests losing the conversation prompt cache on Codex and after thinking-level changes on GPT-6 models.
- Fixed Tern browser operations on `about:blank` and no-op navigations hanging until timeout.
- Fixed SDK and RPC sessions using stale MCP tool lists when servers changed during extension loading.
- Fixed installing plugins from non-GitHub Git URLs and prevented inline credentials from being persisted in plugin metadata or lockfiles.
- Improved recovery from repeated OpenAI Responses request timeouts during productive long-running sessions.
- Fixed JavaScript eval syntax errors lacking source location and a useful code frame.
- Fixed Collab sessions failing to reconnect after network interruptions or device sleep.
- Fixed ACP and browser diagnostics and SSH listings using default paths instead of configured paths.
- Fixed advisors repeatedly returning to models that refused reviewed content; they now remain on the fallback until the conversation changes state.
- Plugin registry discovery warnings are now reported instead of silently ignored.
- Fixed OpenRouter Decisions judge requests through custom provider base URLs returning 404 errors.
- Fixed Codex configuration files being rejected and prevented supported settings from being ignored.
- Fixed secrets appearing in advisor previews when a preview was truncated.
- Restored public compatibility exports required by tools, legacy Pi extensions, and plugins.
- Fixed slow completions ignoring explicitly configured thinking levels, including `:max` and `:off`.
- Fixed session writes failing on Windows FSLogix profile disks.
- Limited persisted eval status history so long-running eval cells do not excessively enlarge session files or slow resume.
- Fixed Codex session prewarming from using a different model or service tier than the resolved session.
- Fixed subagent completion-probe usage disappearing after parking or restarting.
- Fixed Python eval processes hanging while waiting on the kernel control channel.
- Corrected the custom-tool quickstart to use the supported discovery flow and shipped example.
- Fixed browser screenshots providing incorrect coordinate-scaling guidance on high-device-scale displays.
- Fixed browser calls hanging when a tab renderer crashed; they now fail promptly and reload or close the affected tab as appropriate.
- Fixed sessions becoming permanently busy when retry-related session writes failed.
- Fixed collapsed todo lists wasting a row on the hidden-item indicator.
- Fixed concurrent SDK sessions interfering with one another's async jobs and subagent follow-up results.
- Fixed duplicate accessibility-tree output from computer-use eval cells.
- Fixed chained element actions such as `win.ref("e5").click()` throwing errors; element interaction options are now supported and documented.
- Fixed JavaScript and Python `read("artifact://N")` calls returning a capped preview instead of the artifact's selected text.
- Improved guidance for retrieving complete lines when `read`, `eval`, or `bash` output is truncated by the column limit.
- Fixed resumed, switched, and forked sessions losing the prompt cache when Mnemopi or Hindsight auto-recall was enabled.
- Fixed the first prompt losing provider prompt-cache coverage while MCP servers were still starting.
- Fixed coordinate clicks being dropped after password-form submission in omp-launched Chromium.
- Fixed classifier refusals ending fallback chains prematurely when the retry budget was exhausted.
- Fixed reading MCP-advertised `skill://` resources and other MCP resources, including discovery order, loading state, and clean shutdown of stalled servers.
- Fixed smart unexpected-stop detection missing slow judge results, allowing premature stops to recover correctly.
- The `cfg://` settings approval prompt now honors `ask.timeout` rather than always expiring after ten seconds.
- Fixed custom LiteLLM providers not receiving the built-in provider behavior and model/session handling.
- Fixed resumed Cursor sessions losing earlier reasoning after transcript truncation.
- Fixed `computer.window()` failing to find windows by ID or application when many windows were open.
- Fixed `grep` hiding matches that appeared beyond the first 512 bytes of a long line.
- Fixed snapcompaction leaving too little context room after compaction.
- Fixed usage-limited account pools redeeming saved resets for accounts outside the configured pool.

## [18.8.9] - 2026-10-10

### Added

- Added capability-driven extension terminal launches for tmux, Zellij, Herdr, and CMUX, with consolidated multiplexer detection, provider/shell capability feedback, and required POSIX-shell confirmation for shell-input launches; CMUX shell input preserves non-ASCII arguments and pane working directories ([#13620](https://github.com/can1357/oh-my-pi/pull/13620) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Added `/fork pane|window|tab` to open a fork of the session in a new multiplexer pane or window while this session keeps running; bare `/fork` still forks in place ([#13620](https://github.com/can1357/oh-my-pi/pull/13620) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Added Orca CLI-based launches for `/fork pane|window|tab` and `ctx.ui.openTerminal()`, with POSIX-shell confirmation; when Orca can only start a tab as a background terminal, the launch reports a warning instead of a visible tab ([#13620](https://github.com/can1357/oh-my-pi/pull/13620) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).

### Changed

- CLI `--fork` now pairs tool calls the source session left unresolved with an unknown-outcome result, and `/tan` clones report such calls as unknown-outcome instead of aborted; forking a source whose process already exited keeps the process-exit recovery and pending-tool warning ([#13620](https://github.com/can1357/oh-my-pi/pull/13620) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Table charts (`tui.autoGraph`) now cover before/after tables whose rows are different metrics (time, memory, counts): each row's change is drawn as a factor of its "before" value (`48× less`, `+27%`), and rows written in prose are skipped and named under the chart. A single column of scores like `12/12` is drawn as bars filling toward 100%
- In terminals that speak the Tern Surface Protocol (Tern), the composer's bottom bar shows the git branch and its status beside the model chip when the status line has the `git` segment; it outlasts the other facts as the bar narrows, and clicking it opens `/git` ([#15220](https://github.com/can1357/oh-my-pi/pull/15220) by [@H4vC](https://github.com/H4vC))
- Table charts plot scores like `154/160` as the share of their total instead of the first number, and tables comparing two or three columns across four or more metrics now get a chart: a grid of one small panel per metric

### Fixed

- Fixed table charts failing on a table cell such as `3 constructor` or `2 valueOf calls`

## [18.8.8] - 2026-10-10

### Added

- Added `/jobs kill <id>|all` to cancel a running background job (or every one this session owns) from the command line, even while the agent is busy ([#14160](https://github.com/can1357/oh-my-pi/pull/14160) by [@KanwarGill](https://github.com/KanwarGill))
- Added `omp anonymize [session] [-o dir]` to write a shareable copy of a session and its subagent transcripts: only an explicit allowlist of omp metadata (ids, timestamps, models, usage, built-in tool names and options) is kept; message, thinking, and tool-output text become size-annotated `[redacted …]` markers; tool-call paths become mock paths (`/home/seg3/seg4/src/seg9.ts:10-20`), shell commands keep known programs and flags, other literals such as a grep pattern become `PLACEHOLDER_N`, and extension or MCP payloads are redacted whole, with the same original always mapping to the same token across files ([#15077](https://github.com/can1357/oh-my-pi/pull/15077) by [@H4vC](https://github.com/H4vC))
- Added `/dump anon`, which writes the same anonymized session and subagent JSONL to a zip in the temp directory and copies its path ([#15077](https://github.com/can1357/oh-my-pi/pull/15077) by [@H4vC](https://github.com/H4vC))
- Added message times to `/dump` transcripts (assistant turns also show request duration and time to first token), and live status, last activity, pending tool calls, and the partially streamed turn to `/dump all` files for subagents still running, so a stuck subagent can be diagnosed from the archive ([#15121](https://github.com/can1357/oh-my-pi/pull/15121) by [@H4vC](https://github.com/H4vC))
- Added `contextFiles.extra` to load extra instruction files, such as `AGENTS.local.md`, beside the usual context file ([#15147](https://github.com/can1357/oh-my-pi/pull/15147) by [@Shadorain](https://github.com/Shadorain)).
- `/annotate` opens the note you are writing, a file or typed-prompt source, or (for local diff reviews) the current working-tree file in `$VISUAL` or `$EDITOR` with the external-editor key (Ctrl+G by default); a file source is saved back and its notes follow the edited text ([#15151](https://github.com/can1357/oh-my-pi/pull/15151) by [@Shadorain](https://github.com/Shadorain))

### Changed

- A `/models` compaction limit set past a model's standard context window now runs that model on its extended window instead of being silently clamped; the hub warns (noting long-context pricing) and saves on a second Enter, in the terminal and in Tern, and rejects limits past the model's largest window ([#15048](https://github.com/can1357/oh-my-pi/pull/15048) by [@H4vC](https://github.com/H4vC))
- A token compaction limit set in `/models` (or `compaction.modelThresholds`) is now the base omp scales with its usual policy, as if it were the model's window (85% of it by default for bases above ~109k, or `compaction.thresholdPercent` of it), instead of the exact point. Plain numbers saved since 18.8.5 therefore compact earlier; rewrite one as `"f<tokens>"` (or type `f400k` in the hub) to keep it an exact trigger. The `/models` limit field shows where the model would compact as you type (`compacts at 340K · 85% of 400K base`), the preview's **Compacts at** row says why, and the saved message repeats it ([#15065](https://github.com/can1357/oh-my-pi/pull/15065) by [@H4vC](https://github.com/H4vC))

### Fixed

- Fixed `/usage` (or clicking the status-line cost) while the usage dashboard was already open stacking a second dashboard on top; it now focuses the open one ([#15145](https://github.com/can1357/oh-my-pi/pull/15145) by [@H4vC](https://github.com/H4vC))
- Fixed the browser tool prompt not documenting `observe()`'s `viewportOnly` and `includeAll` options, or that `open`/`close`/`run` timeouts are seconds clamped to 1–300 while `waitFor*` timeouts are milliseconds ([#15104](https://github.com/can1357/oh-my-pi/pull/15104) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser relay pages opened in the background (`browser.newPage({ background: true })` in `tab.run`) taking over the user's selected tab; they now open unselected once the relay extension is reinstalled ([#15109](https://github.com/can1357/oh-my-pi/pull/15109) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser `open` with `app.relay` and a `target` failing with `No page target matched` or `Selected tab is no longer available` when the matching tab was opened a moment earlier outside omp; it now waits briefly for the relay to list the tab ([#15112](https://github.com/can1357/oh-my-pi/pull/15112) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed a timed-out `browser.open` holding up the next open of the same browser (apps launched with `app.path` excepted) until its abandoned launch or connect returned; the timeout error now names the step that stalled ([#15117](https://github.com/can1357/oh-my-pi/pull/15117) by [@jinpyo-jeon](https://github.com/jinpyo-jeon) and [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser tabs crashing mid-load on some pages with a same-site iframe, Google Travel among them, after which every open, screenshot and evaluate on the tab timed out ([#15118](https://github.com/can1357/oh-my-pi/pull/15118) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the custom-tool examples' full-documentation link opening a missing page ([#15076](https://github.com/can1357/oh-my-pi/pull/15076) by [@qingshungLI](https://github.com/qingshungLI))
- Fixed the `/models` compaction limit preview and **Compacts at** row rounding fractional percentages (`12.5%` showed as `13%`) ([#15074](https://github.com/can1357/oh-my-pi/pull/15074) by [@H4vC](https://github.com/H4vC))
- Fixed `/omfg` save, overwrite, and validation prompts in Tern opening as a sheet over the candidate rule; they now sit in the composer slot like `ask`, so the rule stays readable while you choose ([#15058](https://github.com/can1357/oh-my-pi/pull/15058) by [@H4vC](https://github.com/H4vC))
- Fixed hotkeys pressed in Tern while omp is still starting (such as Alt+P for the model selector) being ignored; like in other terminals, they now take effect once startup finishes ([#15120](https://github.com/can1357/oh-my-pi/pull/15120) by [@H4vC](https://github.com/H4vC))
- Fixed a startup extension dialog (select, confirm, input) in Tern not receiving keys until it timed out ([#15122](https://github.com/can1357/oh-my-pi/pull/15122) by [@H4vC](https://github.com/H4vC))
- Fixed auto-compaction overflowing the context window every cycle when `compaction.thresholdTokens` or an `f<tokens>` model limit is at or past a window the provider caps lower (such as Factory's 196K Kimi K3); it now compacts at the window less the reserve, and `/models` shows the trigger as capped ([#15146](https://github.com/can1357/oh-my-pi/pull/15146) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed resumed xAI, Factory Droid and OpenAI sessions forgetting earlier reasoning on their first request, while a retry after a stale Responses item error still rebuilds history ([#15148](https://github.com/can1357/oh-my-pi/pull/15148) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed the startup default ignoring the model a provider's discovery names as the account's default: with no model chosen, Devin Pro now starts on SWE-2 at High instead of SWE-1.6 ([#15115](https://github.com/can1357/oh-my-pi/pull/15115) by [@will-bogusz](https://github.com/will-bogusz))

## [18.8.7] - 2026-10-09

### Added

- Added automated release binary publication to build.stencil.so
- Added OSC 7501 program status reporting: terminals and agent inboxes that support it now show whether omp is working, waiting on your answer or approval (with the question), done, or failed (with the error), without parsing the window title. Turn it off with `terminal.programStatus`.
- Added title cards (icon and short code) to `/rename`: the title model picks one for a title you type, or for a generated title when the session has no card yet; `title.icons: boring` keeps renamed titles plain.
- Grammars for less common languages (Kotlin, Swift, Ruby, PHP, Haskell, Verilog, and others) are now downloaded on first use for code summaries, block context, `ast_grep`, `ast_edit`, and TTSR rules; offline, files in those languages are skipped with a note instead of failing. `PI_GRAMMARS_URL` overrides the download location.
- Added `bash.gitGuard` (default off) for checkouts shared by concurrent agents: the bash tool refuses `git stash`, `git reset --hard` or to another commit, and `git checkout`/`switch`/`restore` that would overwrite working-tree files unless a merge or rebase conflict is being resolved; unstaging stays allowed, and commands are judged as they actually run, including inside substitutions, functions, and after `cd`.

### Changed

- Updated `write` tool error message to mention local:// scratch support
- Web search now tells the agent about its X post operators (`site:x.com`, `from:<handle>`) when you are logged in to xAI, so questions about reactions on X reach X search.
- Reduced memory retained after merging unchanged discovered and cached models ([#14252](https://github.com/can1357/oh-my-pi/pull/14252) by [@iliaal](https://github.com/iliaal)).
- The default `smol` model now prefers Claude Haiku 5.5 when it is available.
- Automatic session titles now start when the agent's reply begins rather than when you submit, so a slow-thinking first reply gets a card title (icon and code) instead of a plain fallback title.
- `read file.jsonl?q=…` keeps the other lines' results when a line before the last fails and shows jq's error ahead of them, instead of failing the read; anything else the query wrote to stderr, such as `debug` output, now leads the result too ([#14659](https://github.com/can1357/oh-my-pi/pull/14659) by [@will-bogusz](https://github.com/will-bogusz))
- Title card icons now picture each session's specific subject instead of a generic bug, flask, speedometer, gear, or terminal, or the project's language logo, so sessions in the same project are easier to tell apart.
- Agents whose tool list omits `write` but still get it to run `xd://` tools can now also write `local://` files (reports, notes) outside plan mode; working-tree writes stay blocked.
- Added `worktree.onStart` and `worktree.onExit` settings to start each session in its own worktree and clean it up on exit ([#14908](https://github.com/can1357/oh-my-pi/pull/14908) by [@gitpushoriginmaster](https://github.com/gitpushoriginmaster))
- Added `speech.speed` and `tts.localSpeed` settings (0.5–2.5, default 1) to speed up or slow down local Kokoro speech for live vocalization and the `tts` tool / `omp say`, plus an `omp say --speed` flag; ACP voice clients find both settings and their presets in `speech.models.list` ([#5868](https://github.com/can1357/oh-my-pi/issues/5868))
- `omp update` and the startup update notice leave an omp installed by another app (Tern) to that app instead of replacing its files.
- The startup update notice no longer appears when omp runs from a source checkout.

### Fixed

- Reduced memory growth after one-shot side requests without interrupting ongoing conversations ([#14334](https://github.com/can1357/oh-my-pi/pull/14334) by [@iliaal](https://github.com/iliaal)).
- Fixed sessions staying untitled when you interrupted the first reply to send a queued steer message.
- Fixed browser downloads saving into another tab's `downloads` folder, and `tab.waitForDownload()` saving into the system Downloads folder once another tab closed; each tab in a Chromium omp launched or spawned now saves into its own, iframe downloads included. In those browsers a download no tab tracks (started by a page omp did not open, or finishing after its tab closed) now keeps Chromium's GUID file name instead of its suggested name; connected and relay browsers keep real file names ([#14544](https://github.com/can1357/oh-my-pi/pull/14544) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed browser calls in relay mode failing with "The browser relay … is out of date" after an omp upgrade until the old relay was killed by hand; omp now restarts a relay it started itself under an older version ([#14416](https://github.com/can1357/oh-my-pi/pull/14416) by [@will-bogusz](https://github.com/will-bogusz))
- Fixed `/rename` without a title dropping the session's title card (icon and short code) ([#14980](https://github.com/can1357/oh-my-pi/issues/14980))
- Fixed title cards showing the emoji instead of the Nerd Font icon when the model misremembered the icon's name: dashes for underscores (`nf-md-text-box`), the wrong icon set (`nf-md-spinner` for `nf-fa-spinner`), or reordered, missing, or extra words (`nf-md-test` for `nf-md-test_tube`).
- Fixed `omp update` ignoring the `update.channel` setting: canary users were checked against stable releases, and `--canary`/`--stable` were never remembered.
- Fixed interrupting a reply to send a queued steer message briefly showing omp as idle (title, progress, working indicator) before the steer ran; RPC and SDK clients also no longer see a final `agent_end` for that interrupt.
- Fixed browser tab recordings and video frame/contact-sheet extraction creating `omp-browser-recording-*` and `omp-video-*` scratch directories in your working directory instead of the system temp directory.
- Fixed edit snapshots retaining excess history when metadata or displayed-line provenance grows; the 64 MiB snapshot budget now counts UTF-8 bytes, so CJK- and emoji-heavy files keep fewer versions ([#14975](https://github.com/can1357/oh-my-pi/pull/14975) by [@iliaal](https://github.com/iliaal)).

## [18.8.6] - 2026-10-08

### Added

- Added per-session Git worktree support with `worktree.onStart` and `worktree.onExit` settings to create an isolated worktree for each session and clean it up when the session ends.
- Expanded xAI web search with X post search, including X-only and author-specific queries, author exclusions, date and recency filters, and automatic xAI routing when credentials are available.
- Added xAI-powered reading of X posts, threads and replies, profiles, searches, and hashtags when logged in, replacing the unavailable Nitter mirrors.

### Changed

- Web search now prefers an authenticated `xai-oauth` login over an `xai` API key when both are available, unless `modelProviderOrder` specifies a different order.

### Fixed

- Fixed judge-gated features continuing to use a stale model chain after switching judge roles.
- Improved Anthropic prompt-cache reuse when pruning tool results from long conversations.
- Fixed resumed Claude sessions losing earlier thinking context and prompt-cache reuse when extensions or MCP tools were registered before the first message.
- Fixed subagent advisors configured with `@advisor` using the built-in `slow` model instead of the configured advisor role.
- Fixed the `/switch` command and alternate model picker crashing when stored model speed statistics contained an unnamed model.
- Fixed `lsp` and `generate_image` attempting to read FIFO, terminal, or unbounded device paths, which could hang or exhaust memory.
- Fixed aside messages from extensions being blocked behind a running wait operation.
- Fixed extensions importing `@oh-my-pi/pi-tui/native/*` failing to load in compiled `omp` binaries.
- Fixed raw token markers appearing instead of Nerd Font icons in Anthropic idle recaps, `/btw` and `/omfg` replies, and streaming previews.
- Fixed sessions moved with `/wt` disappearing from resume lists; sessions in Git worktrees now remain discoverable and can be resumed or relocated if their worktree was removed.
- Fixed live config reload ignoring edits made during startup or right after a config symlink was retargeted, until the next unrelated edit.

Older entries are archived in [packages/coding-agent/CHANGELOG.md@6693ddbfd58c](https://github.com/can1357/oh-my-pi/blob/6693ddbfd58ce9edcdc0dc3fe98a8882c9bae834/packages/coding-agent/CHANGELOG.md).

Older fork entries are archived in [packages/coding-agent/CHANGELOG.md@98ee86c3c7bd](https://github.com/arynyklas/oh-my-pi/blob/98ee86c3c7bd4dddc726cb32463c87c6ca14818c/packages/coding-agent/CHANGELOG.md).
Older entries are archived in [packages/coding-agent/CHANGELOG.md@72d5cf31d861](https://github.com/can1357/oh-my-pi/blob/72d5cf31d86101eb0e17beaeda98582938c2eb78/packages/coding-agent/CHANGELOG.md).
Older entries are archived in [packages/coding-agent/CHANGELOG.md@1aace5f8634d](https://github.com/can1357/oh-my-pi/blob/1aace5f8634d376633d7b19035ef5f1ad30f02b0/packages/coding-agent/CHANGELOG.md).
Older entries are archived in [packages/coding-agent/CHANGELOG.md@529c1841b699](https://github.com/can1357/oh-my-pi/blob/529c1841b6990b8c014aa79bac60ac2d54fbaf83/packages/coding-agent/CHANGELOG.md).
## [19.4.0] - 2026-11-30

### Breaking Changes

- System prompt overrides and command templates now use Jinja-style syntax. Plain `{{ variable }}` placeholders and `$1` arguments still work. To migrate Handlebars blocks and helpers, see the system prompt customization guide.
- Subagents no longer start their own subagents by default because `task.maxRecursionDepth` now defaults to `1`. To allow nesting again, set it to `2` or higher, or to `-1` for no limit.

### Added

- Spotlight can rank through an auth gateway: set `spotlight.url` to `<gateway>/v1/spotlight` and `STENCIL_API_KEY` to the gateway token. `omp auth-gateway stdio` serves the route on the CLI's own Stencil login.
- Added `o2ctl mcp` shell commands so agents can mount, inspect, reconnect, and unmount MCP servers at runtime; a server that needs OAuth opens its login page in Tern or your browser
- Added `/schedule <when> <prompt>` to send a prompt later: after a duration (`2h30m`), at a clock time (`14:05`), or when your provider's usage limit resets (`reset`). `/schedule` lists scheduled prompts, `/schedule cancel <id>|all` cancels them, and the status line counts down to the next one. Scheduled prompts are kept when you quit and resume.
- Added `omp mv <source> <destination>` to move a folder on the same filesystem along with its sessions, saved prompts and recaps. Close sessions in the folder before moving it.
- `omp toks` now counts tokens for Gemma 3, Gemma 4 E4B, Qwen 2 / Xiaomi MiMo, MiniMax and Llama 4 / Meta Muse, and adds an offline Gemini 4 count.
- Added `omp debug profile|report|memory <pid>` to debug a running session from another terminal. `profile` captures the main thread and all subagent workers over the same window (`--seconds`, default 10). Results are saved to `~/.omp/reports`. Setting `OMP_JITDUMP=1` makes the dev launcher write a JavaScriptCore jitdump so native profilers can name JIT frames.
- `o2ctl services` now shows service status and recent logs, restarts services with their saved launch commands, and can unregister adopted services without stopping their processes.
- Python `eval` kernels now reclaim memory after five unused turns when usage is above 2 GB, and prompt the agent to reset the kernel at 4 GB. On macOS, freed memory is returned to the system by default.
- Tern agent and job management: tray cards are sorted by urgency, show failure reasons and offer Retry/Re-run actions. Live details can be expanded in the conversation. Finished background agents leave a receipt showing time, cost and lines changed. The card menu adds Steer…, Stop turn and Kill. A new Tape view (`/hub`) shows a timeline of all agents and jobs.
- A draft that starts with an `@agent` chip is sent to that agent without switching views. In Tern, the composer shows the addressed agent and its state, and Esc clears the address.
- Added `tab.act(intent)`/`tab.expect(condition)` for browser tabs and `win.act`/`win.expect` for computer-use windows, so the judge model can run multi-step navigation in one loop. These are controlled by `act.enabled` (default `auto`). Eval `judge()` also supports `box` questions that locate a target in an image.
- `ask` can show quick yes/no questions as a swipeable deck of cards (`<booldeck>`) with images, SVG or Mermaid diagrams, plus skip and undo. `ask` forms also render Mermaid diagrams, and the terminal now displays `<img>` pictures.
- Added the `tui.codeFrame` setting (off by default), which draws terminal code blocks between dashed lines labeled with the language ([#20913](https://github.com/can1357/oh-my-pi/pull/20913) by [@wapenshaw](https://github.com/wapenshaw)).
- In Tern, the `/model` hub can assign an icon to a provider that has no logo. The icon is saved under `providerIcons` in `models.yml`. The model switcher also shows a Frontier chart that plots models by price against intelligence.

### Changed

- `/restart` now cuts off running work the way a crash does, so the relaunch picks up the interrupted turn and every running subagent, foreground or background, exactly like `omp --restore`.
- MCP servers that connect, reconnect with new instructions, or disconnect mid-conversation no longer rewrite the system prompt; the agent learns of the change from a hidden notice before its next request, even mid-turn, so the prompt cache survives.
- When a retry fallback can't read the primary model's server compaction, compaction uses the next configured method instead, so switching back no longer re-reads the full history ([#21114](https://github.com/can1357/oh-my-pi/pull/21114) by [@Mannan-Goyal](https://github.com/Mannan-Goyal)).
- After a fork or branch, the status line's cost starts from zero and shows the session's earlier spend in brackets, such as `$0.42 [$3.10]`.
- The agent no longer refuses related work as out of scope, removes old aliases only when replacing code, and tests every edge case the request names before finishing.
- `/resume` shows compact results with highlighted matches, opens large histories faster, ranks matches better, and can group sessions by folder.
- Improved `@` completion: Tab picks the highlighted row, folder completion lists every entry, and the list no longer flickers while you type.
- `timeout` in the bash tool now also kills processes left running by its command, except `nohup` programs, self-detaching daemons and `timeout --foreground`.

### Fixed

- An HTTP MCP server that answers `resources/templates/list` (or another resource/prompt listing) with 401/403 no longer puts omp into an endless OAuth refresh and re-attach loop; after one refresh the listing is logged and skipped, and the server stays connected ([#21130](https://github.com/can1357/oh-my-pi/issues/21130)).
- `/copy` no longer lists empty assistant turns, such as a cancelled reply, that had nothing to copy ([#20869](https://github.com/can1357/oh-my-pi/issues/20869))
- Fixed mouse input in `/settings` and other fullscreen screens when `tui.mouse` is off.
- Fixed session persistence: large sessions no longer make unnecessary temporary transcript copies, SQL- and Redis-backed sessions stay writable during rewrites, and starting several `omp` processes on one database no longer fails ([#21102](https://github.com/can1357/oh-my-pi/pull/21102) by [@joshuaswarren](https://github.com/joshuaswarren), [#20740](https://github.com/can1357/oh-my-pi/pull/20740) by [@sjawhar](https://github.com/sjawhar), [#20743](https://github.com/can1357/oh-my-pi/pull/20743) by [@sjawhar](https://github.com/sjawhar), [#17968](https://github.com/can1357/oh-my-pi/pull/17968) by [@sjawhar](https://github.com/sjawhar)).
- Saving settings no longer strips comments and formatting from a hand-edited `config.yml` ([#11477](https://github.com/can1357/oh-my-pi/issues/11477), [#21119](https://github.com/can1357/oh-my-pi/pull/21119) by [@XYZ1024-alt](https://github.com/XYZ1024-alt)).
- Fixed model and provider issues: Claude `reasoning_extraction` refusals are no longer repeated after a resume, switching away from OpenAI after a remote compaction no longer fails, Anthropic `compaction_content_mismatch` errors no longer trigger useless retries, and Cursor sessions no longer compact too early ([#21113](https://github.com/can1357/oh-my-pi/pull/21113) by [@Mannan-Goyal](https://github.com/Mannan-Goyal), [#20099](https://github.com/can1357/oh-my-pi/issues/20099), [#20342](https://github.com/can1357/oh-my-pi/pull/20342) by [@lemonleks](https://github.com/lemonleks), [#15377](https://github.com/can1357/oh-my-pi/issues/15377), [#20510](https://github.com/can1357/oh-my-pi/issues/20510), [#20356](https://github.com/can1357/oh-my-pi/pull/20356) by [@morali](https://github.com/morali)).
- Ctrl+R no longer closes dialogs that are shown in place of the composer ([#21072](https://github.com/can1357/oh-my-pi/pull/21072) by [@Dangerboi](https://github.com/Dangerboi)).
- The eval `commit` helper now runs hooks the same way `git commit -m` does ([#21065](https://github.com/can1357/oh-my-pi/pull/21065) by [@Dangerboi](https://github.com/Dangerboi)).
- Commands no longer inherit the terminal's `OSC7577_TOKEN` ([#21056](https://github.com/can1357/oh-my-pi/issues/21056)).
- `--offline` now keeps reads of X URLs on the active model's provider ([#21058](https://github.com/can1357/oh-my-pi/pull/21058) by [@Dangerboi](https://github.com/Dangerboi)).
- Fixed MCP issues: connections to legacy Streamable HTTP servers and servers with empty GET listeners now work, and tool results keep images inline and save other binary content to files ([#21053](https://github.com/can1357/oh-my-pi/pull/21053) by [@ThaddeusJiang](https://github.com/ThaddeusJiang), [#21079](https://github.com/can1357/oh-my-pi/issues/21079), [#14598](https://github.com/can1357/oh-my-pi/issues/14598)).
- Fixed ask forms and dialogs: they now fit the terminal and scroll, and rows they push off screen go to scrollback ([#20920](https://github.com/can1357/oh-my-pi/pull/20920) by [@loishi](https://github.com/loishi), [#20788](https://github.com/can1357/oh-my-pi/pull/20788) by [@jaredlyon](https://github.com/jaredlyon), [#20816](https://github.com/can1357/oh-my-pi/issues/20816)).
- `/rewind` now opens on the cancelled prompt instead of an empty interrupted turn ([#20867](https://github.com/can1357/oh-my-pi/issues/20867)).
- LSP now reports server exits instead of timing out, handles checkouts reached through symlinks, and `lsp reload` restarts TypeScript analysis ([#19238](https://github.com/can1357/oh-my-pi/issues/19238), [#20459](https://github.com/can1357/oh-my-pi/pull/20459) by [@J4ck1e2000](https://github.com/J4ck1e2000), [#20402](https://github.com/can1357/oh-my-pi/pull/20402) by [@alphastorm](https://github.com/alphastorm)).
- Fixed browser tool issues: query strings are hidden from relay status, sensitive headers are redacted in `request(id)`, pages from multiple Chrome profiles are listed, named tabs attach correctly over `app.cdp_url`, `ariaSnapshot({ diff: true })` returns diffs, and `tab.requests` accepts `*` globs ([#20447](https://github.com/can1357/oh-my-pi/issues/20447), [#19582](https://github.com/can1357/oh-my-pi/issues/19582), [#20427](https://github.com/can1357/oh-my-pi/pull/20427) by [@JamieJ5926](https://github.com/JamieJ5926), [#20293](https://github.com/can1357/oh-my-pi/pull/20293) by [@xiaolikt](https://github.com/xiaolikt), [#16621](https://github.com/can1357/oh-my-pi/issues/16621), [#16622](https://github.com/can1357/oh-my-pi/issues/16622), [#21007](https://github.com/can1357/oh-my-pi/pull/21007) by [@H4vC](https://github.com/H4vC)).
- Fixed isolated task merge-back failing on a root runtime lock ([#12328](https://github.com/can1357/oh-my-pi/issues/12328), [#20414](https://github.com/can1357/oh-my-pi/pull/20414) by [@JamieJ5926](https://github.com/JamieJ5926)).
- RPC stdin now rejects oversized or invalid UTF-8 commands as parse errors ([#20410](https://github.com/can1357/oh-my-pi/pull/20410) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Fixed grep output highlighting ([#21090](https://github.com/can1357/oh-my-pi/pull/21090) by [@JustasMasiulis](https://github.com/JustasMasiulis)).
- Fixed Tern on phones, where All agents didn't open the agent hub, and copying a sent prompt in Tern now includes its images.
- Fixed prompt-cache reuse after rewinds, branches, forks, clones and resumes ([#21110](https://github.com/can1357/oh-my-pi/issues/21110), [#16855](https://github.com/can1357/oh-my-pi/issues/16855), [#18836](https://github.com/can1357/oh-my-pi/issues/18836), [#20391](https://github.com/can1357/oh-my-pi/pull/20391) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Fixed slow selection movement on the `/extensions` ALL tab ([#21101](https://github.com/can1357/oh-my-pi/issues/21101)).
- `web_search` on Parallel now respects `site:` paths and reports engines whose results were all out of scope ([#21082](https://github.com/can1357/oh-my-pi/issues/21082)).
- Fixed memory retention from finished subagents, debug capture, stale file snapshots and `fd` on large trees. `bash` also limits traces of large scripts ([#21030](https://github.com/can1357/oh-my-pi/pull/21030) by [@sjawhar](https://github.com/sjawhar), [#21050](https://github.com/can1357/oh-my-pi/issues/21050), [#20982](https://github.com/can1357/oh-my-pi/pull/20982) by [@sjawhar](https://github.com/sjawhar), [#20983](https://github.com/can1357/oh-my-pi/pull/20983) by [@sjawhar](https://github.com/sjawhar), [#20981](https://github.com/can1357/oh-my-pi/pull/20981) by [@sjawhar](https://github.com/sjawhar), [#20882](https://github.com/can1357/oh-my-pi/issues/20882)).
- Fixed status line segments under built-in presets ([#20911](https://github.com/can1357/oh-my-pi/issues/20911), [#21014](https://github.com/can1357/oh-my-pi/pull/21014) by [@hyeonggyu](https://github.com/hyeonggyu)).
- Fixed shell tool issues: long in-process utilities no longer stall other tools, `fd … | head` exits early, large outputs no longer stall, and `!` commands that probe the terminal no longer hang for about 5 seconds ([#21050](https://github.com/can1357/oh-my-pi/issues/21050), [#10214](https://github.com/can1357/oh-my-pi/issues/10214), [#19946](https://github.com/can1357/oh-my-pi/pull/19946) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Tool commands run inside `bash` now accept multiple values for array flags, validate paths after a `cd`, show array item fields in `--help`, and report `parentToolCallId` ([#21045](https://github.com/can1357/oh-my-pi/issues/21045), [#20271](https://github.com/can1357/oh-my-pi/issues/20271), [#20288](https://github.com/can1357/oh-my-pi/pull/20288) by [@koeria](https://github.com/koeria)).
- A CLI prompt that starts with `/skill:<name>` now runs the skill ([#16506](https://github.com/can1357/oh-my-pi/issues/16506), [#16502](https://github.com/can1357/oh-my-pi/issues/16502)).
- `/review` and diff views now work with reftable repositories, and `/annotate`/`/review` check for newer PR revisions before reusing a cached diff ([#16591](https://github.com/can1357/oh-my-pi/issues/16591), [#20905](https://github.com/can1357/oh-my-pi/pull/20905) by [@anatoli-tsinovoy](https://github.com/anatoli-tsinovoy)).
- Fixed restore: `omp --restore` restarts only subagents that were active in the last run, and interrupted ACP turns can be resumed ([#16868](https://github.com/can1357/oh-my-pi/issues/16868), [#20446](https://github.com/can1357/oh-my-pi/pull/20446) by [@nick-maderight](https://github.com/nick-maderight), [#20400](https://github.com/can1357/oh-my-pi/pull/20400) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Fixed model discovery: Ollama models without tool support now use text tool calls, llama.cpp exposes decision models to the `judge` role, LiteLLM shows the correct reasoning levels, and a timed-out discovery no longer overwrites the cached model list ([#21041](https://github.com/can1357/oh-my-pi/issues/21041), [#20997](https://github.com/can1357/oh-my-pi/issues/20997), [#11353](https://github.com/can1357/oh-my-pi/issues/11353), [#20720](https://github.com/can1357/oh-my-pi/pull/20720) by [@lij113](https://github.com/lij113)).
- Fixed models hub issues: thinking-level chips follow the symbol preset, and fallback chains list only chat-eligible models ([#21016](https://github.com/can1357/oh-my-pi/issues/21016), [#20897](https://github.com/can1357/oh-my-pi/issues/20897), [#20907](https://github.com/can1357/oh-my-pi/pull/20907) by [@koeria](https://github.com/koeria)).
- Extensions loaded by the compiled binary can now import `autolearn/settings` ([#16454](https://github.com/can1357/oh-my-pi/issues/16454)).
- The todo reminder no longer automatically continues a turn that ends with a recommendation ([#17253](https://github.com/can1357/oh-my-pi/issues/17253)).
- Fixed eval issues: on Windows, subagent calls that previously deadlocked now fail with an explanation, and eval starts even if the working directory was deleted ([#18644](https://github.com/can1357/oh-my-pi/issues/18644), [#16376](https://github.com/can1357/oh-my-pi/issues/16376)).
- Hindsight auto-recall now respects the server's 500-token query limit ([#17787](https://github.com/can1357/oh-my-pi/issues/17787)).
- Fixed table charts with day-first dates and non-ASCII units ([#16331](https://github.com/can1357/oh-my-pi/issues/16331)).
- The bash visualization now shows script shims as the command that ran ([#19627](https://github.com/can1357/oh-my-pi/issues/19627)).
- Composer predictions now work on more reasoning models and reappear after a resume ([#20992](https://github.com/can1357/oh-my-pi/pull/20992) by [@shryu1994](https://github.com/shryu1994)).
- Wrapped diff rows in the git app now break at word boundaries ([#21020](https://github.com/can1357/oh-my-pi/pull/21020) by [@aleister1102](https://github.com/aleister1102)).
- Fixed subagent cost totals, workspace reuse, MCP tool views, and state display in the Agent Hub, HUD and tray ([#21029](https://github.com/can1357/oh-my-pi/pull/21029) by [@sjawhar](https://github.com/sjawhar), [#21033](https://github.com/can1357/oh-my-pi/pull/21033) by [@sjawhar](https://github.com/sjawhar), [#21031](https://github.com/can1357/oh-my-pi/pull/21031) by [@sjawhar](https://github.com/sjawhar), [#21032](https://github.com/can1357/oh-my-pi/pull/21032) by [@sjawhar](https://github.com/sjawhar), [#20989](https://github.com/can1357/oh-my-pi/pull/20989) by [@sjawhar](https://github.com/sjawhar), [#20922](https://github.com/can1357/oh-my-pi/pull/20922) by [@Xytronix](https://github.com/Xytronix)).
- Fixed service logs: progress-bar redraws are collapsed into one line, memory use is bounded, and logs are cleared at 25 MiB. CPU profiles also cover the whole capture.
- Fixed `edit` patch handling and error messages.
- Fixed background process handling: daemons are no longer killed by mistake, and `cmd &` servers keep running after omp exits in non-interactive modes ([#20572](https://github.com/can1357/oh-my-pi/issues/20572), [#20828](https://github.com/can1357/oh-my-pi/pull/20828) by [@koeria](https://github.com/koeria)).
- A `bash` call that ends through `exit` or `set -e` now reports how it ended, and commands killed by a signal report the correct exit code ([#18879](https://github.com/can1357/oh-my-pi/issues/18879), [#21002](https://github.com/can1357/oh-my-pi/pull/21002) by [@Bensonluo](https://github.com/Bensonluo)).
- Sessions with missing images now show placeholders instead of failing ([#20903](https://github.com/can1357/oh-my-pi/issues/20903), [#20906](https://github.com/can1357/oh-my-pi/pull/20906) by [@koeria](https://github.com/koeria)).
- The checkpoint tool description now explains that it creates conversation checkpoints, not Git checkpoints ([#20230](https://github.com/can1357/oh-my-pi/issues/20230), [#20404](https://github.com/can1357/oh-my-pi/pull/20404) by [@JamieJ5926](https://github.com/JamieJ5926)).
- Collaboration guests keep earlier history, and joining a large session no longer closes the room ([#20990](https://github.com/can1357/oh-my-pi/pull/20990) by [@sjawhar](https://github.com/sjawhar), [#17286](https://github.com/can1357/oh-my-pi/issues/17286)).
- Fixed selective commit summaries, hook variables, `take(path)` safety, and files that were moved and then edited ([#20397](https://github.com/can1357/oh-my-pi/pull/20397) by [@alphastorm](https://github.com/alphastorm), [#20364](https://github.com/can1357/oh-my-pi/issues/20364), [#20367](https://github.com/can1357/oh-my-pi/pull/20367) by [@Eridanus117](https://github.com/Eridanus117), [#20036](https://github.com/can1357/oh-my-pi/issues/20036), [#20221](https://github.com/can1357/oh-my-pi/pull/20221) by [@JamieJ5926](https://github.com/JamieJ5926), [#20298](https://github.com/can1357/oh-my-pi/issues/20298), [#20308](https://github.com/can1357/oh-my-pi/pull/20308) by [@koeria](https://github.com/koeria)).
- Paged reads of large SQLite tables no longer stall ([#17554](https://github.com/can1357/oh-my-pi/pull/17554) by [@Bensonluo](https://github.com/Bensonluo)).
- Sessions saved with a web-search model selected now restore the default chat model ([#17314](https://github.com/can1357/oh-my-pi/issues/17314), [#20383](https://github.com/can1357/oh-my-pi/pull/20383) by [@JamieJ5926](https://github.com/JamieJ5926)).
- A notice is now shown when auto-learn creates a skill ([#20440](https://github.com/can1357/oh-my-pi/pull/20440) by [@BadAd84](https://github.com/BadAd84)).
- `omp --help` now works without the native addon ([#20733](https://github.com/can1357/oh-my-pi/pull/20733) by [@Quantum-Quasar](https://github.com/Quantum-Quasar)).
- `/usage` now shows percentage-only Z.AI quotas as percentages ([#9979](https://github.com/can1357/oh-my-pi/pull/9979) by [@aleister1102](https://github.com/aleister1102)).
- The TUI no longer freezes on unresponsive filesystems or while streaming large edits with TTSR rules.
- Tall SVG figures now fit on short SIXEL and iTerm2 terminals ([#20977](https://github.com/can1357/oh-my-pi/issues/20977)).
- Lookups by session id now find Chrome side panel sessions ([#20865](https://github.com/can1357/oh-my-pi/issues/20865)).
- Running tool cards keep updating across new turns ([#11136](https://github.com/can1357/oh-my-pi/issues/11136), [#20313](https://github.com/can1357/oh-my-pi/issues/20313)).
- On Linux, prompts no longer hang when `systemd-logind` doesn't respond ([#20307](https://github.com/can1357/oh-my-pi/issues/20307)).
- Extension presenters now receive TTSR notices and todo reminders, and invalid `context` hook output is dropped and reported ([#20994](https://github.com/can1357/oh-my-pi/issues/20994), [#20910](https://github.com/can1357/oh-my-pi/issues/20910)).
- Codex auto-reset no longer uses another Team member's reset ([#20619](https://github.com/can1357/oh-my-pi/issues/20619)).

Older entries are archived in [packages/coding-agent/CHANGELOG.md@b5de5f338a1f](https://github.com/can1357/oh-my-pi/blob/b5de5f338a1f0b261b92a53b45209b4167a94a8d/packages/coding-agent/CHANGELOG.md).
