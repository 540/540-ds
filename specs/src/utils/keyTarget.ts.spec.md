---
predictable: spec
---
## Specification Details
- **ID:** SPEC-1249
- **Name:** src/utils/keyTarget.ts

### Description
<!-- predictable:module-summary=A utility that classifies the DOM target of a keyboard event as a text-editing field, a pressable control, or neither, so a talk's keyboard navigation knows which keys to yield to the focused element. -->
**Areas:** Runtime

`keyTarget.ts` — Key target. Checks: “`keyTarget.keyTarget` only works when `el` is not null.” 1 requirement: 1 verified.

### Declarations

`keyTarget` — Declares 1 function:
- `keyTarget`(`target`) — requires `el` is not null [verified]

A `[verified]` requirement is one the operation checks itself.

### Notation

A requirement is a condition an operation needs in order not to fail in the way its own row names — an operation with several failures carries a row for each, and meeting one says nothing about the others. Some a caller supplies, others the operation establishes and checks itself. Nobody has checked the callers.

`implemented` — the operation exists in the code; every machine-written row carries it.

Tags: `[implemented, verified]` — the operation checks this and refuses when it fails.
`[verified]` on the card above and `[implemented, verified]` on a row below are one state. Ids in the machine-managed sections below are assigned per run and are not stable references; cite the requirement's sentence.

### Analysis

#### keyTarget.keyTarget <!-- predictable:group -->

##### ANL-0066 [implemented, verified]
`keyTarget.keyTarget` only works when `el` is not null.

<!-- predictable:analysis -->

<!-- predictable:subject=keyTarget.keyTarget -->

<!-- predictable:vc=il1.null-dereference -->

<!-- predictable:sibling-vcs=il2.null-dereference il3.null-dereference il4.null-dereference -->

- **Code locations:** [src/utils/keyTarget.ts:42-48](../../../src/utils/keyTarget.ts#L42-L48)

<!-- predictable:code-locations=.predictable-code/specs/locations/SPEC-1249/ANL-0066.md -->
