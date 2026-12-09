---
predictable: spec
---
## Specification Details
- **ID:** SPEC-1062
- **Name:** src/components/organisms/LineChart/types.ts

### Description
`types.ts` — Types. This project's call graph records DIRECT calls only, so a function passed to a container, destructured into an exported binding, or reached through a dynamic lookup is not one it can see. Within that limit it records no call to this module. `LineSeries` carries `label`, `values`, `tone` and `dashed`; `LineChartProps` carries `categories`, `series`, `label`, `area`, `min`, `max`, `unit`, `decimals` and 1 more. No requirements recorded yet — 1 declaration was examined and no obligation was decided about it.
