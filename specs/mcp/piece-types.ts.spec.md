---
predictable: spec
---
## Specification Details
- **ID:** SPEC-1252
- **Name:** mcp/piece-types.ts

### Description
<!-- predictable:module-summary=Module defining the registry of supported piece types (currently talk decks) with their names, triggers, status, rules file, and template folder, serving as the single source of truth used by the MCP tools and metadata build. -->
**Areas:** MCP Metadata, MCP Tools

The piece types the MCP serves. PIECE_TYPES holds one entry, talk: name 'Charla', status 'stable', rulesFile 'normas-charlas.md', templateDir 'TalkTemplate', the triggers charla, presentación, slides, diapositivas, deck, ponencia, talk and presentation, and a Spanish description starting 'Una charla de 540 para proyectar'. PIECE_TYPE_IDS lists the keys of PIECE_TYPES in order, so it is ['talk'].
