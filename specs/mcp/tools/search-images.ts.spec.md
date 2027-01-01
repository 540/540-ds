---
predictable: spec
---
## Specification Details
- **ID:** SPEC-058
- **Name:** mcp/tools/search-images.ts

### Description
<!-- predictable:module-summary=The Search-images module provides a search-images function that performs an image search operation, exposed via a searchImages entry point, but no further requirements or implementation details have been recorded yet. -->
**Areas:** MCP Tools

searchImages defines the MCP tool search-images, with an optional query, kind (imagen or textura), orientation (horizontal or vertical), tone (oscura, clara, cálida or neutra), exclude (ids or biblioteca: refs) and limit (an integer from 1 to 60, 8 by default). Its handler leaves out the excluded images and those not matching kind, orientation or tone. The query, with accents removed and lowercased, is split on characters other than a-z, 0-9 and ñ into terms longer than two characters, leaving out del, las, los, con, para, una and que. With terms, each image scores per term 3 when a topic equals the term or has its stem (a trailing es or s, then a trailing a or o, removed), else 2 when a word of a topic has its stem, else 1 when a word longer than two characters of its id or description has its stem; images scoring zero are dropped and the rest sorted by score, highest first, then by id. Without terms every remaining image is kept in library order. It returns as JSON the total kept and the first limit images, each with id, ref, kind, topics, description, tone, orientation, size '<width>×<height>', author and preview; when none is returned it adds a hint 'No photo matched. Try broader words or no filters; the library has <n> photos, with topics such as <up to 20 distinct topics>.'.

### Declarations

`search-images` — Declares 3 functions: `fold`(`s`) (internal), `stem`(`word`) (internal) and `caminos`(`camino`, `oscuras`, `oscura`, `score`, `image`, `terms`) (internal).

`searchImages` — Declares 1 operation: `handler`(`_pa0`, `metadata`).

### Notation

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it.
