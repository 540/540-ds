---
predictable: spec
---
## Specification Details
- **ID:** SPEC-067
- **Name:** scripts/render/spelling.mjs

### Description
<!-- predictable:module-summary=Spelling is a module that checks the spelling of rendered talk content as part of the piece validation pipeline. -->
**Areas:** Piece Rendering

checkSpelling(source, {origin = 'document', wordsFile = WORDS_FILE}) checks the spelling of a talk's copy and resolves to one warning per unknown word. WORDS_FILE is palabras-540.txt next to the module: one word per line, where '#' starts a comment, read trimmed and lowercased; a words file that cannot be read gives no words. The source is parsed with parse (scripts/render/parse.mjs) and its copy is every text outside a code element and every attribute value with a value, except attributes that carry code, numbers or option names (id, src, href, class, variant, tone, align, value, width, height and the other SVG and layout attributes of its NOT_COPY list); an attribute value starting with [ or { that is JSON contributes its strings, except those under the keys src, href, network, id, icon, light, dark, kind and tone, and one that is not JSON is copy as a whole. Each copy's tags are dropped and its words (runs of Spanish and English letters, with an optional apostrophe suffix) are checked: a word shorter than three letters, with two capitals or a lowercase letter followed by a capital, known to the Spanish or English dictionary (as written or lowercased), in the words file (lowercased), or starting with a capital is skipped. Each other word gives one warning, at the position of the element of its first appearance: '<position>: "<word>" is not in the Spanish or English dictionary' followed by ', <n> times' when it appears more than once, ' (did you mean <up to three Spanish suggestions, quoted and comma-separated>?)' when the Spanish dictionary has suggestions, and '; fix it, or add it to render/palabras-540.txt if it is right'.

### Declarations

`spelling.mjs` — Declares 7 functions:
- `loadCheckers`() — internal, no requirement inferred
- `loadWords`(`file`) — internal, no requirement inferred
- `collectCopy`(`nodes`) — internal, no requirement inferred
- `plain`(`text`) — internal, no requirement inferred
- `isAcronymOrCode`(`word`) — internal, no requirement inferred
- `isCapitalized`(`word`) — internal, no requirement inferred
- `checkSpelling`(`source`, `_pattern`) — no requirement inferred

### Notation

On the cards: `internal` — nothing outside this file can reach the operation (a `private` member, or a declaration the module does not export), so a requirement here is not addressed to anybody outside it. `no requirement inferred` — no requirement on this page is about the operation. Either nothing was decided about it, or what was decided is not addressed to a caller (see `internal`); neither means nothing is needed. Where the analysis could not finish, the description above says so by name.
