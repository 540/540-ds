---
predictable: spec
---
## Specification Details
- **ID:** SPEC-047
- **Name:** mcp/server.ts

### Description
<!-- predictable:module-summary=Server is the module that implements the application's server, providing its runtime entry point, though no specific declarations or requirements have been recorded for it yet. -->
**Areas:** MCP Transports

createServer(metadata) returns a new McpServer named '540-ds', titled '540 design system', with the metadata's version and, as the instructions every client reads on connecting, metadata.instructions.content. It registers every tool of the registry (mcp/tools/index.ts) in its order, with the tool's title, description and input schema and the annotations readOnlyHint true and openWorldHint false; calling a tool runs its handler with the call's input and this metadata.

### Declarations

`server` — Declares 1 function: `createServer`(`metadata`).
