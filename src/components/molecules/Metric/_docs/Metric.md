El dato: **una cifra grande, lo que mide en gris y su variación en negrita, dentro de una caja.** Son las tarjetas de telemetría de la charla («0,84 %», «−88 % desde el 6,94 % inicial»).

## Anatomía

1. **Cifra** en `title-l`, como `h3`.
2. **Etiqueta** en `body-s` secundario: qué mide.
3. **Variación** en `body-s-bold` primario: cuánto ha cambiado y desde dónde.
4. **MetricNote**, aparte: la nota de la fuente (qué se midió, cuándo y cómo), debajo de una fila de `Metric` o de **cualquier gráfica**, en `body-s` a 14 px incluso en proyección.

La caja es la de Card: borde fino, sin radio, sin sombra, centrada.

## Cuándo usarlo

- Tres o cuatro cifras comparables en una fila, con su nota de origen debajo.
- `MetricNote`, también sin `Metric`: debajo de unas `Bars`, un `LineChart` o cualquier otra gráfica, en un `Stack gap="s"` con ella. Las gráficas no tienen opción propia para la fuente: es esta nota. Si varias comparten fuente, una sola nota.

## Cuándo no

- Una cifra sola en medio de un texto: va en el texto, con su fuente dicha ahí mismo, sin `MetricNote`.
- Texto largo: la etiqueta es una línea.

## Variantes

Ninguna. La variación es opcional.

## Estados

Ninguno.

## Decisiones de diseño

### La variación en negro, también en oscuro

En la charla, en modo oscuro la variación iba en el acento. El sistema la deja en primario en los dos temas: el texto solo va en negro y gris, y la negrita ya la destaca.

### La nota no crece en proyección

Las notas de telemetría son letra pequeña de verdad: 14 px aunque el cuerpo suba a 20. Si hace falta leerlas, no son notas.

## Accesibilidad

- La cifra es un `h3`: entra en el índice. La etiqueta, debajo, la explica.

## Uso

**Do**

- Tres o cuatro Metric en un Grid, y una MetricNote debajo.
- Una MetricNote debajo de cada gráfica, con su fuente.
- Cifras con la unidad.

**Don't**

- Más de una cifra por caja.
- Colores en la variación.

## Equivalencias

En las charlas es `.card-centrada` con `.dato-delta` y `.nota-telemetria` (CSS propio de la charla).
