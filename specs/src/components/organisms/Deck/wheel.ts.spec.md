---
predictable: spec
---
## Specification Details
- **ID:** SPEC-1106
- **Name:** src/components/organisms/Deck/wheel.ts

### Description
<!-- predictable:module-summary=Wheel is a module providing a wheel-based gesture handler used by deck navigation to interpret mouse wheel input as directional slide navigation. -->
**Areas:** Runtime

`wheel.ts` — Wheel. Checks: “`wheel.ownsWheel` only works when `el` is not null.” 1 requirement: 1 verified.

### Declarations

`wheel` — Declares 4 functions:
- `wheelDelta`(`e`, `pageHeight`) — no requirement inferred
- `createWheelGesture`() — no requirement inferred
- `scrolls`(`overflow`) — internal, no requirement inferred
- `ownsWheel`(`target`) — requires `el` is not null [verified]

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
