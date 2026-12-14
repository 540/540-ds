---
predictable: spec
---
## Specification Details
- **ID:** SPEC-1117
- **Name:** src/components/atoms/Bullets/types.ts

### Description
`types.ts` — Types. This project's call graph records DIRECT calls only, so a function passed to a container, destructured into an exported binding, or reached through a dynamic lookup is not one it can see. Within that limit it records no call to this module. `BulletsOrientation` is `(typeof BULLETS_ORIENTATIONS)[number]`. It also declares `BulletsProps`, whose target is too long to state here. No requirements recorded yet — 2 declarations were examined and no obligation was decided about them.
