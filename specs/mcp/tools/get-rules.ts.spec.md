---
predictable: spec
---
## Specification Details
- **ID:** SPEC-051
- **Name:** mcp/tools/get-rules.ts

### Description
<!-- predictable:module-summary=Provides the MCP tool handler that returns design system rules shared from the project for an agent to consult. -->
**Areas:** MCP Tools

getRules defines the MCP tool get-rules, whose input is pieceType (the piece types of mcp/piece-types.ts, 'talk' by default). Its handler looks up metadata.rules[pieceType]: when there is none it returns an error result 'No rules for "<pieceType>" (available: <the piece types that have rules, comma-separated, or none>).'; otherwise it returns a text result 'Source: <rules source> (design system <metadata version>)' followed by a blank line and the rules' content.

### Types

`getRules` — Declares 1 operation: `handler`(`_pa0`, `metadata`).
