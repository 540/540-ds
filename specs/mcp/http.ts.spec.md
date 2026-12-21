---
predictable: spec
---
## Specification Details
- **ID:** SPEC-044
- **Name:** mcp/http.ts

### Description
<!-- predictable:module-summary=The Http module provides the HTTP server entry point used to expose the system over a web interface, invoked from the Firebase and serve startup paths. -->
**Areas:** MCP Transports

handleMcpRequest(request, metadata) serves the MCP over Streamable HTTP as a Web-standard handler. An OPTIONS request is answered 204 with no body and the CORS headers: Access-Control-Allow-Origin '*', Access-Control-Allow-Methods 'POST, OPTIONS', Access-Control-Allow-Headers 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID' and Access-Control-Expose-Headers 'Mcp-Session-Id, Mcp-Protocol-Version'. Any other method but POST is answered 405 with the header Allow 'POST, OPTIONS', the CORS headers and the JSON-RPC body {jsonrpc: '2.0', error: {code: -32000, message: 'Method not allowed: this MCP server is stateless and only accepts POST.'}, id: null}. A POST gets its own server from createServer(metadata) and a stateless transport (no session id, plain JSON responses); the transport's response is read whole and returned with its status, status text and headers plus the CORS headers, and the server is closed afterwards, whether the request succeeded or threw.

### Declarations

`http` — Declares 2 functions: `withCors`(`response`) (internal) and `handleMcpRequest`(`request`, `metadata`).

### Notation

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it.
