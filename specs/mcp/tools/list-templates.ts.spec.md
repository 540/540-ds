---
predictable: spec
---
## Specification Details
- **ID:** SPEC-056
- **Name:** mcp/tools/list-templates.ts

### Description
<!-- predictable:module-summary=A module providing a function to list available templates. -->
**Areas:** MCP Tools

listTemplates defines the MCP tool list-templates, which takes no input. Its handler returns as JSON the metadata version, the count and, for each piece type of PIECE_TYPES in order, its pieceType, name, description, triggers, status and the tools that have data for it: get-rules when the metadata has its rules, get-template when it has its template, get-patterns when that template has patterns, and get-template-stops when it has stops, in that order.

### Declarations

`list-templates` — Declares 1 function: `toolsFor`(`pieceType`, `metadata`) (internal).

`listTemplates` — Declares 1 operation: `handler`(`_input`, `metadata`).

### Notation

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it.
