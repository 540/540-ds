---
predictable: spec
---
# Talk template

<!-- predictable:capability={"authors":["runner"],"backlog":false,"covers":["src/templates/TalkTemplate/TalkTemplate.tsx"],"created":"","guidelines":[],"id":"SPEC-965","lastModified":"","lastVerified":"","proseDigest":"641f37bc33842e64","relatedSpecs":[]} -->
**Areas:** Templates

TalkTemplate (src/templates/TalkTemplate/TalkTemplate.tsx) is a whole example talk built only from catalog components, and it renders on the server without a browser. TalkTemplate({defaultTheme}) renders one Deck whose theme is defaultTheme, 'dark' unless given. The Deck's index links to its five numbered blocks, in this order: '#contar', '#comparar', '#procesos', '#datos' and '#pantallas'; each is the id of a BlockTitle in the talk, and the blocks appear in the page in that same order. Its footer shows the tagline 'Una línea que resume de qué iba la charla.', one link per network of 540 labelled 'LinkedIn de 540', 'X de 540' and 'Instagram de 540', and the copyright '© 2026 540'.
