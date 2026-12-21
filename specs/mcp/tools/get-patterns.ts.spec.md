---
predictable: spec
---
## Specification Details
- **ID:** SPEC-050
- **Name:** mcp/tools/get-patterns.ts

### Description
<!-- predictable:module-summary=Provides a get-patterns function that exposes pattern data from the shared module, likely backing an MCP tool for querying design patterns. -->
**Areas:** MCP Tools

getPatterns defines the MCP tool get-patterns, whose input is pieceType ('talk' by default) and an optional need. Its handler returns an error result 'No patterns for "<pieceType>".' when the piece type has no template or its template has no patterns. Otherwise it splits need, with accents removed and lowercased, on whitespace into terms longer than two characters, and keeps the patterns whose need and piece, folded the same way, contain any of the terms (all patterns when there are no terms). It returns as JSON the pieceType and the kept patterns, adding hint 'No pattern matched. Call get-patterns without need to see them all.' when none is kept.

### Declarations

`get-patterns` — Declares 1 function: `fold`(`s`) (internal).

`getPatterns` — Declares 1 operation: `handler`(`_pa0`, `metadata`).

### Notation

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it.
