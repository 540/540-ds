---
predictable: spec
---
## Specification Details
- **ID:** SPEC-1389
- **Name:** mcp/skills.ts

### Description
<!-- predictable:module-summary=This module implements the Agent Skills MCP extension, exposing each skill's files as resources and serving a skills/list and skills/get catalog for agents that query the design system. -->
**Areas:** MCP Metadata

`skills.ts` — Skills. Checks: “`registerSkills` throws `McpError` unless `skill` is not null.” and 1 more. 2 requirements: 2 verified.

### Declarations

`skills` — Declares 3 functions:
- `skillUri`(`skill`, `file`) — no requirement inferred
- `entry`(`skill`) — internal, no requirement inferred
- `registerSkills`(`server`, `metadata`) — requires `skill` is not null [verified]

A `[verified]` requirement is one the operation checks itself.

`registerSkills` — Declares 1 operation: `lambda`(`request`).

Requires of its callers (1) — a `[verified]` one the operation checks itself, or the analysis proved:
- for `lambda_60_57`: `skill` is not null [verified]

### Notation

A requirement is a condition an operation needs in order not to fail in the way its own row names — an operation with several failures carries a row for each, and meeting one says nothing about the others. Some a caller supplies, others the operation establishes and checks itself. Nobody has checked the callers.

`implemented` — the operation exists in the code; every machine-written row carries it.

Tags: `[implemented, verified]` — the operation checks this and refuses when it fails.
`[verified]` on the card above and `[implemented, verified]` on a row below are one state.

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it. `no requirement inferred` — no requirement on this page is about the operation. Either nothing was decided about it, or what was decided is not addressed to a caller (see `internal`); neither means nothing is needed. Where the analysis could not finish, the description above says so by name. Ids in the machine-managed sections below are assigned per run and are not stable references; cite the requirement's sentence.

### Analysis

#### skills.registerSkills <!-- predictable:group -->

##### ANL-0067 [implemented, verified]
`registerSkills` throws `McpError` unless `skill` is not null.

<!-- predictable:analysis -->

<!-- predictable:subject=skills.registerSkills -->

<!-- predictable:vc=il1.domain-guard -->

<!-- predictable:throws=McpError -->

<!-- predictable:canonical=`skills.registerSkills` only works when `skill` is not null. -->

- **Code locations:** [mcp/skills.ts:40-65](../../mcp/skills.ts#L40-L65)

<!-- predictable:code-locations=.predictable-code/specs/locations/SPEC-1389/ANL-0067.md -->

#### registerSkills.lambda_60_57 <!-- predictable:group -->

##### ANL-0068 [implemented, verified]
`lambda` throws `McpError` unless `skill` is not null.

<!-- predictable:analysis -->

<!-- predictable:subject=registerSkills.lambda_60_57 -->

<!-- predictable:vc=il1.domain-guard -->

<!-- predictable:throws=McpError -->

<!-- predictable:canonical=`registerSkills.lambda_60_57` only works when `skill` is not null. -->

- **Code locations:** [mcp/skills.ts:60-64](../../mcp/skills.ts#L60-L64)

<!-- predictable:code-locations=.predictable-code/specs/locations/SPEC-1389/ANL-0068.md -->
