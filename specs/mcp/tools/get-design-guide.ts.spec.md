---
predictable: spec
---
## Specification Details
- **ID:** SPEC-049
- **Name:** mcp/tools/get-design-guide.ts

### Description
<!-- predictable:module-summary=Provides a single MCP tool function that retrieves the design guide content from shared resources for use by an AI agent. -->
**Areas:** MCP Tools

getDesignGuide defines the MCP tool get-design-guide, which takes no input. Its handler returns an error result 'No design guide yet (expected at <guide source>).' when metadata.designGuide has empty content, and otherwise a text result 'Source: <guide source> (design system <metadata version>)' followed by a blank line and the guide's content.

### Types

`getDesignGuide` — Declares 1 operation: `handler`(`_input`, `metadata`).
