---
predictable: spec
---
# Piece rendering

<!-- predictable:capability={"authors":["runner"],"backlog":false,"covers":["scripts/render/index.mjs","scripts/render/core.mjs","scripts/render/parse.mjs","scripts/render/rules.mjs","scripts/render/spelling.mjs","src/render.setup.ts"],"created":"","guidelines":[],"id":"SPEC-544","lastModified":"","lastVerified":"","proseDigest":"2e6dab82172d492c","relatedSpecs":[]} -->
**Areas:** Piece Rendering

buildPieces (src/render.setup.ts), the global setup of the render test project, runs scripts/build-pieces.mjs with the current Node executable, inheriting its output, so the pieces folder the renderer reads is built before those tests run.
