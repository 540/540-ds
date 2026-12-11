---
predictable: spec
---
# Runtime problems panel

<!-- predictable:capability={"authors":["runner"],"backlog":false,"covers":["scripts/runtime/panel.mjs"],"created":"","guidelines":[],"id":"SPEC-1105","lastModified":"","lastVerified":"","proseDigest":"d5b6b0fd31a22a90","relatedSpecs":[]} -->
**Areas:**

**Areas:** Runtime Panel

The problems panel of the browser runtime (scripts/runtime/panel.mjs) shows over the page what the Node renderer would print to the terminal. showProblems({title, summary = '', problems, hint = '', tone = 'error'}) appends to document.body a <ds-problems> element with an open shadow root holding a <style> and a <section class='panel'> whose data-tone is the tone and whose role is 'alert' when the tone is 'error' and 'status' otherwise. The section holds a header with an h1 of the title and a 'Copiar' button, then a paragraph with the summary only when there is one, an ordered list with one item per problem, and a paragraph with the hint only when there is one. Only when the tone is not 'error' does the header also hold a 'Cerrar' button (aria-label 'Cerrar') that removes the panel from the page. The panel's text is the title, the summary, each problem as '- <problem>' and the hint, leaving out the empty ones, joined by newlines; showProblems logs that text with console.error for the 'error' tone and with console.warn otherwise. Clicking 'Copiar' writes that text to the clipboard and relabels the button 'Copiado'; when the clipboard refuses, it selects the panel's contents instead and relabels the button 'Seleccionado'.
