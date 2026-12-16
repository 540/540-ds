La plantilla: **una charla entera montada solo con el catálogo, con todas las paradas que el sistema sabe hacer y texto genérico.** Sale de revisar las siete charlas de 540 (construyendo el sistema —HTML y Next—, historias de usuario con IA, juniors e IA, show & tell, sistemas de diseño y la newsletter en datos) y reunir cada tipo de parada que usan.

Es un **catálogo de paradas, no una charla para dar**: tiene muchas más paradas y más amarillo del que cabe en una. Una charla real copia de aquí las que necesita, las combina para que ninguna forma pase del 30 % (desde cinco paradas de contenido) y cumple `normas-charlas.md`.

## Estructura

| Parte | Paradas |
|---|---|
| Portada | `Cover` con pregunta, evento, logo (el del cliente si lo hay y se puede usar; si no, el de 540) y foto |
| 01 · Contar | Índice con `SimpleList` · cabecera y cuerpo · `Statements` · `Story` · pila con `Spotlight` · objeción (`Story kind="objection"`) · tres listas · `Quote` |
| 02 · Comparar | Antes y ahora (`Card` + `ArrowList`) · tres tarjetas por pasos con pie · cuatro tarjetas · cinco compactas con destacada · cinco centradas · seis numeradas · equipo con retrato · `TeamMember` · `CardList` · `CaseItem` · `Punchline` aparte |
| 03 · Procesos | `Flow` con `Punchline` dentro · `Timeline` con aviso · zoom en una hoja (`Steps` + `Sheet`) · `ProgressBar` por pasos · `Cycle` con panel · `Schema` por capas · `Heartbeat` |
| 04 · Datos | Cuatro `Metric` con `Count` y `MetricNote` · dos `Bars` y un `Share` por pasos · tabla de barras con detalle · línea anotada con `Schema` · `LineChart` · `BarSeries` apiladas · `Dumbbell` · `Funnel` · tres `ProgressRing` · `Waffle` · `Heatmap` · `Scatter`. Cada gráfica, con su fuente en una `MetricNote` (la de `Schema`, en el `caption`) |
| 05 · Imágenes y pantallas | Texto con su imagen al lado (`Grid` 7 + 5) · cita con foto · dos pantallas comparadas (`Grid` 6 + 6 con `Image ratio="auto"`) · `Screenshot` · `Tools` (las que se quedan y las descartadas) · `LogoCarousel` · `Marquee` · `Question` · contacto con `Form` |
| Cierre | `Closing` y el pie del `Deck` |

## Cómo se usa

1. Copia `TalkTemplate.tsx` con el nombre de la charla.
2. Elige las paradas que cuentes y combínalas: ninguna forma por encima del 30 % (desde cinco paradas de contenido) y nunca dos iguales seguidas. Cada bloque lleva su `BlockTitle` con foto y al menos una parada con imagen.
3. Cambia los textos y las fotos. Ningún estilo, ningún `style=`, ningún valor a mano.
   Los textos de la plantilla son de muestra: dicen qué va en cada sitio, no cómo se maneja. Por ejemplo, en la parada `zoom` la flecha abre la hoja y la siguiente la cierra, pero eso no se escribe en pantalla.
4. Repasa la lista final de las normas.

## Lo que no está (todavía)

Lo que usaban las charlas y el sistema aún no tiene, para pedirlo a diseño si hace falta:

- Las entradas de texto con GSAP (líneas que suben, palabra a palabra, escalonados). Las paradas entran sin animación.
- El diagrama animado con una «ficha» que recorre los nodos (zooms de implementación y flujo de trabajo).
- El marco de móvil con captura dentro (show & tell). Mientras, `Screenshot`.
- La pista de estado horizontal (hecho, bloqueado, previsto) y las calles con segmentos de espera (show & tell).
- La parada de apoyo «Solo si preguntan» después del pie.
- La exportación a PDF por pasos de la newsletter.
- Una cifra sola y grande que ocupe la parada (`Metric` es para filas de tres o cuatro).
