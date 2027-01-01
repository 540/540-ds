---
predictable: overview
---
## Project overview

`main` — “El sistema de diseño de 540 en código: tokens, componentes React y documentación en Storybook.” 1 package, 38 modules, 61 requirements: 20 violated, 37 verified, 4 informal. 59 stated failures.

### `mcp`

> “Un servidor [MCP](https://modelcontextprotocol.io) que deja a un agente (Claude en Desktop, en claude.ai o en Claude Code) **consultar el sistema de diseño de 540 mientras monta una pieza**: las normas, la plantilla y sus paradas, los patrones, los componentes con sus props, las fichas y los tokens.”
> — [`mcp/README.md`](../mcp/README.md)

8 of 26 modules carry an inferred requirement, 11 requirements: 1 violated, 10 verified. Not every row below repeats its requirement as a count, so the tallies there add up to fewer than this.

- `get-component-docs.ts` — Provides `getComponentDocs.handler`. 1 requirement: 1 verified.
- `get-component-stories.ts` — Provides `getComponentStories.handler`. 1 requirement: 1 verified.
- `get-component.ts` — Provides `getComponent.handler`. 1 requirement: 1 verified.
- `get-skill.ts` — Provides `getSkill.handler`. 2 requirements: 2 verified.
- `get-template-stops.ts` — Provides `getTemplateStops.handler`. 1 requirement: 1 verified.
- `serve.ts` — 1 requirement: 1 violated.
- `shared.ts` — Provides `ToolDef.handler`, `defineTool`, `json`, `text` and 4 more. Requires for `findComponent`: `part` is not null [verified]; for `summary`: `description` is not null [verified].
- `skills.ts` — Provides `skillUri`, `registerSkills` and `registerSkills.lambda`. Requires for `registerSkills` and `lambda_60_57`: `skill` is not null [verified].

- `Piece rendering` — 1 requirement: 1 informal.

### `scripts`

- `core.mjs` — Provides `extractTalk`, `prepareTalk`, `resolveElement`, `resolveComponent` and 2 more. Requires for `prepareTalk`: the `length` of `errors` is missing or falsy [verified]; for `renderBody`: `includes`(`body`, "<ds-mark") returns false [verified] and 42 more rules. `asImage`, `asLibraryImage`, `asNumber`, `fromJson`, `markup` and `prepareTalk` can fail with the error `TagError`; `asImage`, `fromAttr`, `fromJson`, `markup`, `prepareTalk`, `resolveComponent`, `resolveElement` and `resolveNodes` can be rejected with the error "TagError" — it delegates to `asLibraryImage`, which enforces that precondition; `extractTalk` can be rejected with the error "TagError" when `the length of the blocks is greater than 1`; `fromAttr` can fail with the error `TagError` when `raw` is null; `fromAttr`, `fromJson`, `markup`, `prepareTalk`, `resolveComponent`, `resolveElement` and `resolveNodes` can be rejected with the error "TagError" — it delegates to `asImage`, which enforces that precondition; `fromAttr`, `fromJson`, `markup`, `prepareTalk`, `resolveComponent`, `resolveElement` and `resolveNodes` can be rejected with the error "TagError" — it delegates to `asNumber`, which enforces that precondition; `fromAttr`, `fromJson`, `prepareTalk`, `resolveComponent`, `resolveElement` and `resolveNodes` can be rejected with the error "TagError" — it delegates to `markup`, which enforces that precondition; `fromAttr`, `markup`, `prepareTalk`, `resolveComponent`, `resolveElement` and `resolveNodes` can be rejected with the error "TagError" — it delegates to `fromJson`, which enforces that precondition; `fromJson`, `markup`, `prepareTalk`, `resolveComponent`, `resolveElement` and `resolveNodes` can be rejected with the error "TagError" — it delegates to `fromAttr`, which enforces that precondition; `prepareTalk` can fail with the error `TagError` — one of 2 ways `prepareTalk` can raise this error, each with its own row. 7 requirements: 2 violated, 4 verified, 1 informal. 49 stated failures. `asLibraryImage` has 2 failure conditions and 1 of them is stated on its page, `fromAttr` has 7 failure conditions and 6 of them are stated on its page and `fromJson` has 22 failure conditions and 6 of them are stated on its page — the rest are in the findings in Predictable Code (the Control Center, or your editor).
- `index.mjs` — Provides `renderTalk` and `checkOffline`. Requires for `renderTalk`: `pieces` is present and is not falsy [verified] and 3 more rules. `checkOffline` and `readImage` can fail with the error `TagError`; `renderTalk` can be rejected with the error "TagError" — it delegates to `checkOffline`, which enforces that precondition. 5 requirements: 2 violated, 1 verified, 2 informal. 3 stated failures. `readImage` has 3 failure conditions and 1 of them is stated on its page — the rest are in the findings in Predictable Code (the Control Center, or your editor).
- `panel.mjs` — Provides `showProblems`. 1 requirement: 1 violated.
- `parse.mjs` — Provides `decode`, `parse`, `tidy` and `decode.lambda`. Requires for `lambda_8_55`: `code` is at least 0 and `code` is at most 1114111 [violated] and 6 more rules. `lambda_8_55` can fail with the error `TagError`; `parse` can fail with the error `TagError` — one of 16 conditions under which `parse` fails, and 8 of them are stated here. 7 requirements: 6 violated, 1 verified. 2 stated failures. `parse` has 16 failure conditions and 8 of them are stated on its page — the rest are in the findings in Predictable Code (the Control Center, or your editor).
- `runtime.mjs` — `rejectPath` can fail with the error `TagError`. 1 requirement: 1 violated. 1 stated failure.
- `spelling.mjs` — Provides `checkSpelling`. 1 requirement: 1 violated.

### `src`

- `BarSeries.tsx` — Provides `BarSeries`. Requires for `BarSeries`: 0 is at most `j` and `j` is less than the `length` of `tones` [violated].
- `Button.tsx` — Provides `Button`. Requires for `Button`: `rest` is not null [verified].
- `Carousel.tsx` — Provides `Carousel`. Requires for `Carousel`: `track` is not null [verified].
- `Deck.tsx` — Provides `Deck`. Requires for `Deck`: `bar` is not null [verified].
- `Dialog.tsx` — Provides `Dialog`. Requires for `Dialog`: `dialog` is not null [verified].
- `Field.tsx` — Provides `Field`. Requires for `Field`: `rest` is not null [verified].
- `LineChart.tsx` — Provides `LineChart`. Requires for `LineChart`: 0 is at most `i` and `i` is less than the `length` of `tones` [violated].
- `LogoCarousel.tsx` — Provides `LogoCarousel`. Requires for `LogoCarousel`: `track` is not null [verified]. 2 requirements: 1 violated, 1 verified.
- `Marquee.tsx` — Provides `Marquee`. Requires for `Marquee`: `r` is not null [verified]; `f` is not null [verified].
- `NavMobile.tsx` — Provides `NavMobile`. Requires for `NavMobile`: `panel` is not null [verified]. 2 requirements: 1 violated, 1 verified.
- `Sheet.tsx` — Provides `Sheet`. Requires for `Sheet`: `stop` is not null [verified].
- `Spotlight.tsx` — Provides `Spotlight`. Requires for `Spotlight`: `el` is not null [verified].
- `Steps.tsx` — Provides `Steps`, `Step` and `PanelStack`. Requires for `Step`: `to` is not null [verified]; for `Steps`: `el` is not null [verified].
- `client.ts` — Requires for `slotHtml`: `slot` is not null [verified].
- `islands.ts` — Provides `whenSlotMounts`, `Slot`, `revive` and `registryOf`. `revive` can fail with the error "540-ds: component ""; `revive` can fail with the error `Error`.
- `keyTarget.ts` — Provides `keyTarget`. Requires for `keyTarget`: `el` is not null [verified].
- `main.tsx` — Requires for `__moduleInit__`: the value of `getElementById`(`document`, "root") is not null [violated].
- `scale.ts` — Provides `niceScale` and `position`. Requires for `niceScale`: `count` is not null [verified].
- `server.ts` — Provides `renderIsland`, `renderStatic` and `renderToString`. Requires for `renderIsland`: `type` is not null [verified]; for `renderToString`: `options` is not null [verified]. `renderIsland` can be rejected with the error "540-ds: component "" when `the type equals null`; `lambda_27_19` can fail with the error "540-ds: slot "".
- `useCenterState.ts` — Provides `useCenterState`. Requires for `useCenterState`: `el` is not null [verified].
- `useDeckNavigation.ts` — Provides `useDeckNavigation`. Requires for `useDeckNavigation`: `t` is not null [verified].
- `useTokenValue.ts` — Provides `useTokenValue`, `useResolvedValue` and `toHex`. 1 requirement: 1 violated.
- `wheel.ts` — Provides `wheelDelta`, `createWheelGesture` and `ownsWheel`. Requires for `ownsWheel`: `el` is not null [verified].

A requirement is a condition an operation needs in order not to fail in the way its own row names — an operation with several failures carries a row for each, and meeting one says nothing about the others. Some a caller supplies, others the operation establishes and checks itself. Nobody has checked the callers.

**verified** — the operation checks this and refuses when it fails.
**informal** — the analysis could not find where this is checked. This does not mean something is wrong.
**violated** — the analysis found a case where the condition fails.

`falsy` is JavaScript's word for a value that counts as false in a condition: `false`, `0`, an empty string, `null`, `undefined` or `NaN`.

**stated failure** — the operation is stated to fail with a named error — a behaviour it has, and one this analysis did not settle as prevented.
