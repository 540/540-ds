---
predictable: spec
---
## Specification Details
- **ID:** SPEC-052
- **Name:** mcp/tools/get-template.ts

### Description
<!-- predictable:module-summary=Provides a single accessor function for retrieving the shared page template used to assemble a finished piece. -->
**Areas:** Templates

getTemplate defines the MCP tool get-template, whose input is pieceType ('talk' by default). Its handler returns an error result 'No template for "<pieceType>" (available: <the piece types with a template, comma-separated, or none>).' when metadata.templates has no entry for it. Otherwise it returns as JSON the pieceType, the template's component, docs and shell, and an index of its stops, each with only its id, component, title, components and block, where block is '<ordinal> · <title>' or null for a stop outside a numbered block; a stop's code, dependencies and sample assets are left out.

### Types

`getTemplate` — Declares 1 operation: `handler`(`_pa0`, `metadata`).
