---
predictable: spec
---
## Specification Details
- **ID:** SPEC-053
- **Name:** mcp/tools/get-tokens.ts

### Description
<!-- predictable:module-summary=This module exposes a getTokens function that retrieves the design token data from the shared layer for consumers elsewhere in the system. -->
**Areas:** Tokens

getTokens defines the MCP tool get-tokens, with an optional category (color, measure or typography) and an optional query. Its handler takes the tokens of that category, or of every category when it is omitted, keeps those whose name or group contains the query case-insensitively (all when no query is given), and returns as JSON the metadata version, the count and the tokens.

### Types

`getTokens` — Declares 1 operation: `handler`(`_pa0`, `metadata`).
