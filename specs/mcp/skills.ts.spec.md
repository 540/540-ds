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

### Requirements

#### REQ-0001 [implemented, tested]
Asking skills/get for a skill:// address that no served skill has is refused with an invalid-params error (code -32602); a known SKILL.md address returns that skill with its frontmatter.

<!-- predictable:authors=[{"agent":"maintainer","person":null}] -->

<!-- predictable:test={"codeDigest":"4479315623905038329","language":"typescript","name":"skills/get gives one skill, and -32602 for an unknown uri","outcome":"passed","path":"mcp/server.test.ts","reaches":["mcp.skills.registerSkills","mcp.skills.registerSkills.lambda_60_57"],"requirementDigest":"10085384815567704493","testDigest":"8741956223673745636"} -->

#### REQ-0002 [implemented, tested]
skills/list returns every served skill in one complete page, cached publicly, each with its SKILL.md skill:// address, its frontmatter and every one of its files as a skill:// address with a sha256 digest and a size.

<!-- predictable:authors=[{"agent":"maintainer","person":null}] -->

<!-- predictable:test={"codeDigest":"15737820464802172625","language":"typescript","name":"skills/list gives every skill with its SKILL.md uri, frontmatter and every file with digest and size","outcome":"passed","path":"mcp/server.test.ts","reaches":["mcp.skills.registerSkills"],"requirementDigest":"12558233470499564079","testDigest":"11321746758642554208"} -->

#### REQ-0003 [implemented, tested]
Every file of every skill is served as a resource at skill://<skill>/<path> whose text is the file's content, byte for byte the size skills/list reports, and SKILL.md is served as Markdown.

<!-- predictable:authors=[{"agent":"maintainer","person":null}] -->

<!-- predictable:test={"codeDigest":"15737820464802172625","language":"typescript","name":"serves every file of every skill as a resource, with the size skills/list gives","outcome":"passed","path":"mcp/server.test.ts","reaches":["mcp.skills.registerSkills"],"requirementDigest":"15271582991654820266","testDigest":"7223078201132110160"} -->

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
