---
predictable: spec
---
## Specification Details
- **ID:** SPEC-057
- **Name:** mcp/tools/search-components.ts

### Description
<!-- predictable:module-summary=Module Search-components exposes a function to search for components, likely by querying available components based on criteria such as name or type. -->
**Areas:** MCP Tools

searchComponents defines the MCP tool search-components, whose input is a query of at least two characters. Its handler splits the query, with accents removed and lowercased, on whitespace into terms longer than one character and scores each component: per term, 10 when its name or a part's name contains it, 4 when its or a part's description does, 2 when a prop's name or description (of the component or a part) does, plus the number of times the term occurs in its design sheet, at most 5. It keeps the components scoring above zero, highest first, at most 8, and returns as JSON the query and the results (name, level and the first sentence of the description, or of the first part's), adding hint 'Nothing matched. Call list-components to see everything.' when there are none.

### Declarations

`search-components` — Declares 1 function: `fold`(`s`) (internal).

`searchComponents` — Declares 1 operation: `handler`(`_pa0`, `metadata`).

### Notation

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it.
