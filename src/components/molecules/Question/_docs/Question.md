La pregunta: **una pregunta en negro y su respuesta en gris, bajo una línea fina.** Es la pieza del árbol de decisiones de la charla: «Q1 · ¿Quién consume el resultado?».

## Anatomía

Una línea de 1 px arriba, 16 px de aire, la pregunta en `body-m` primario (con su número en negrita al principio) y la respuesta en `body-m` secundario, 8 px por debajo. Centrada.

## Cuándo usarlo

- Preguntas numeradas con su respuesta, apiladas.
- Dentro de una tarjeta o de una hoja.
- Preguntas abiertas a la sala: numeradas, sin respuesta y debajo del título de la parada. Si hace falta un matiz, va en la misma línea, detrás de la pregunta en negrita («**Q1 · ¿Qué mediríais primero?** Pensad en vuestro equipo»).

## Cuándo no

- Una pregunta suelta que abre la parada: eso es un título. Una lista de preguntas a la sala sí es `Question`, aunque ninguna lleve respuesta.

## Variantes

Ninguna. La respuesta es opcional.

## Estados

Ninguno.

## Decisiones de diseño

### Dos tintas, dos voces

La pregunta en negro es lo que se plantea; la respuesta en gris es lo que se decidió. Sin comillas ni iconos.

## Accesibilidad

- Dos párrafos, sin rol propio. El número de la pregunta va en el texto («Q1 ·»), así se lee.

## Uso

**Do**

- Numerar las preguntas.
- Respuestas de una o dos frases.

**Don't**

- Más de cuatro preguntas seguidas en una parada.

## Equivalencias

En las charlas es `.pregunta` y `.respuesta` (CSS propio de la charla).
