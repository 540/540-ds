---
predictable: spec
---
# Schema drawings and step context

<!-- predictable:capability={"authors":["runner"],"backlog":false,"covers":["src/components/organisms/Schema/Schema.tsx","src/components/organisms/Steps/StepsContext.ts"],"created":"","guidelines":[],"id":"SPEC-825","lastModified":"","lastVerified":"","proseDigest":"223886c9832a363f","relatedSpecs":[]} -->
**Areas:**

**Areas:** Organisms

The Schema drawing components (src/components/organisms/Schema/Schema.tsx) draw a talk's diagrams and light them step by step, reading the step state that src/components/organisms/Steps/StepsContext.ts provides. StepsContext holds {current, total, guided} and defaults to {current: Infinity, total: 0, guided: false}, so outside any Steps block useSteps returns that default and everything counts as visible; StepOnContext defaults to true, so useStepOn returns true outside any Step. schema maps each drawing name (shapes such as node, highlighted, note and pill; lines such as line, lineStrong, lineDashed and arrowhead; chart series; accents; text sizes) to its CSS-module class name. Schema renders an svg with role img and the given viewBox, containing a title element and, only when a description is given, a desc element; its aria-labelledby names the title's id, followed by the desc's id when there is a description. A Schema is guided when its guided prop is true or the surrounding Steps is guided, and it carries data-current, equal to the current step, only when it is guided and the current step is finite. SchemaLayer renders a g element with data-step (its step, 0 by default) and data-label, and with data-on only when the current step is at least its step, so a layer outside any Steps is always on. SchemaFrame wraps its children in a div and, only when a caption is given, follows it with the caption as secondary, centred body text. SchemaVoice renders a paragraph with aria-live polite whose text, when the current step is finite, is the label at the current step, or the last label once the step runs past the end; outside any Steps it is empty.
