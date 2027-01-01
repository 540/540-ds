---
predictable: spec
---
## Specification Details
- **ID:** SPEC-055
- **Name:** mcp/tools/list-components.ts

### Description
<!-- predictable:module-summary=Provides a single MCP tool handler that lists available design system components by delegating to shared logic. -->
**Areas:** MCP Tools

listComponents defines the MCP tool list-components, with an optional level (atom, molecule, organism or template). Its handler returns as JSON the metadata version, the count and every component of that level (every component when it is omitted), each with its name, level, the first sentence of its description (of its first part's description when it has none, or null) and, only when it has parts, the names of its parts.

### Types

`listComponents` — Declares 1 operation: `handler`(`_pa0`, `metadata`).
