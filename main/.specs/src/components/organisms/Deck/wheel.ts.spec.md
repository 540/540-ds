---
predictable: spec
---
## Specification Details
- **ID:** SPEC-1106
- **Name:** src/components/organisms/Deck/wheel.ts

### Description
`wheel.ts` — Wheel. Called from `useDeckNavigation.useDeckNavigation`, and possibly from places the call graph cannot see. `DeckStepDetail` carries `direction`. `createWheelGesture` returns a closure, and no requirement here is about what runs inside it. `createWheelGesture` builds `mean`, and no requirement here is about what runs inside it. Checks: “`wheel.ownsWheel` only works when `el` is not null.” 1 requirement: 1 verified.

### Declarations

`wheel` — Declares 4 functions:
- `wheelDelta`(`e`, `pageHeight`) — “The vertical distance of a wheel event in pixels, whatever its deltaMode.” — no requirement inferred
- `createWheelGesture`() — “Groups wheel events into gestures and says, per event, whether it completes a step: 1 (forward), -1 (back) or 0 (nothing yet, or this gesture already moved).” — no requirement inferred
- `scrolls`(`overflow`) — internal, no requirement inferred
- `ownsWheel`(`target`) — “Whether the wheel belongs to what is under the pointer and not to the talk: a field, a dialog, or a box with its own scroll (a Carousel, a code block, a Sheet that overflows).” — requires `el` is not null [verified]

A `[verified]` requirement is one the operation checks itself.

### Notation

A requirement is a condition an operation needs in order not to fail in the way its own row names — an operation with several failures carries a row for each, and meeting one says nothing about the others. Some a caller supplies, others the operation establishes and checks itself. Nobody has checked the callers.

`implemented` — the operation exists in the code; every machine-written row carries it.

Tags: `[implemented, verified]` — the operation checks this and refuses when it fails.
`[verified]` on the card above and `[implemented, verified]` on a row below are one state.

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it. `no requirement inferred` — no requirement on this page is about the operation. Either nothing was decided about it, or what was decided is not addressed to a caller (see `internal`); neither means nothing is needed. Where the analysis could not finish, the description above says so by name. Ids in the machine-managed sections below are assigned per run and are not stable references; cite the requirement's sentence.

### Analysis

#### wheel.ownsWheel <!-- predictable:group -->

##### ANL-0060 [implemented, verified]
`wheel.ownsWheel` only works when `el` is not null.

<!-- predictable:analysis -->

<!-- predictable:subject=wheel.ownsWheel -->

<!-- predictable:vc=il1.null-dereference -->

<!-- predictable:sibling-vcs=il2.null-dereference il3.null-dereference il4.null-dereference il5.null-dereference il6.null-dereference il7.null-dereference il8.null-dereference -->

- **Code locations:** [src/components/organisms/Deck/wheel.ts:107-116](../../../../../src/components/organisms/Deck/wheel.ts#L107-L116)

<!-- predictable:code-locations=.predictable-code/specs/locations/SPEC-1106/ANL-0060.md -->
