---
predictable: spec
---
# Talk template

<!-- predictable:capability={"authors":["runner"],"backlog":false,"covers":["src/templates/TalkTemplate/TalkTemplate.tsx"],"created":"","guidelines":[],"id":"SPEC-965","lastModified":"","lastVerified":"","proseDigest":"8a7cde7ed15853a8","relatedSpecs":[]} -->
**Areas:** Templates

TalkTemplate (src/templates/TalkTemplate/TalkTemplate.tsx) is a whole example talk built only from catalog components, and it renders on the server without a browser. TalkTemplate({defaultTheme}) renders one Deck whose theme is defaultTheme, 'dark' unless given. The Deck's index links to its five numbered blocks, in this order: '#contar', '#comparar', '#procesos', '#datos' and '#pantallas'; each is the id of a BlockTitle in the talk, and the blocks appear in the page in that same order. In the processes block, the timeline stop 'recorrido' carries only text in its steps; its zoom is a stop of its own, 'zoom', placed right after it and before the stop 'tramo', and it holds the Sheet titled 'El detalle ampliado'. Its footer shows the tagline 'Una línea que resume de qué iba la charla.', one link per network of 540 labelled 'LinkedIn de 540', 'X de 540' and 'Instagram de 540', and the copyright '© 2026 540'. In the data block, between '#datos' and '#pantallas', every stop says where its figures come from: the stops 'cifras', 'barras', 'tabla', 'lineas', 'series-apiladas', 'antes-despues', 'embudo', 'anillos', 'gofre', 'mapa-calor' and 'dispersion' each end with a MetricNote starting 'Qué se midió, cuándo y cómo', and the stop 'linea' puts that sentence in its SchemaFrame's caption.
