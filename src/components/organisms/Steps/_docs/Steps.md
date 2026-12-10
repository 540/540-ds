Un bloque que **se recorre por pasos con el teclado o la rueda**: la misma flecha que salta de parada en parada enciende primero el paso siguiente mientras el bloque está a la vista y, al agotarse los pasos, pasa a la siguiente parada. Es la mecánica de `[data-pasos]` de las charlas.

## Anatomía

1. **Steps:** el bloque, con el número total de pasos.
2. **Step:** cada pieza, con el paso desde el que se ve (`from`) y, si se oculta después, hasta cuál (`to`). Un paso se ve si `from ≤ actual < to`.
3. **PanelStack:** varias versiones de un bloque en la misma celda (por ejemplo, tres cabeceras que se turnan): solo se ve la del paso.

Lo que aún no toca no se ve, y entra con opacidad y un desplazamiento de 12 px.

## Qué va entre Steps y Step

Entre el bloque y sus pasos solo pueden ir piezas de maquetación que dejan pasar los pasos:

- **Stack**, para poner una cabecera sobre una rejilla o una frase debajo.
- **Grid** y **GridItem**, para que cada tarjeta de una rejilla entre en su paso: el `Step` va **dentro** del `GridItem`, envolviendo la tarjeta.
- **PanelStack**, para turnar versiones de un bloque.

Cualquier otra pieza (una `Card`, un `Section`…) corta los pasos: lo que tenga dentro se queda siempre a la vista y el render avisa. Dentro de un `Step` sí puede ir cualquier pieza, como la `Card` del ejemplo.

```tsx
<Steps total={4}>
  <Stack>
    <SectionHeader title="Cuatro tarjetas que entran una a una" align="center" />
    <Grid>
      {[1, 2, 3, 4].map((n) => (
        <GridItem key={n} span={3}>
          <Step from={n}>
            <Card ordinal={`0${n}`} title={`Tarjeta ${n}`} align="center">
              Dos frases sobre esta tarjeta.
            </Card>
          </Step>
        </GridItem>
      ))}
    </Grid>
  </Stack>
</Steps>
```

Solo entra cada tarjeta nueva: no hace falta repetir la rejilla en un `PanelStack` con una copia por paso.

## PanelStack: versiones que se turnan

`PanelStack` pone sus `Step` uno encima de otro, en la misma celda: ocupa lo que ocupe el más alto y solo se ve el del paso. Sirve para un bloque que **cambia**, no para uno que **crece** (para eso, la rejilla de arriba).

- Cada versión es un `Step` con `from` y `to`: la primera de `0` a donde empieza la segunda, la segunda desde ahí. Que no se solapen: `to` de una es `from` de la siguiente.
- La última versión no lleva `to` si se queda hasta el final.
- `collapse` va en un `Step` **fuera** de un `PanelStack` que no debe guardar su hueco mientras está oculto (una nota que aparece y empuja lo de debajo). Dentro de un `PanelStack` no hace falta: las versiones ya comparten celda.

```tsx
<Steps total={4}>
  <Stack>
    <PanelStack>
      <Step from={0} to={3}>
        <SectionHeader title="Título que presenta las tarjetas" align="center" />
      </Step>
      <Step from={3}>
        <SectionHeader title="Otro título cuando ya están todas" align="center" />
      </Step>
    </PanelStack>
    {/* la rejilla con sus Step */}
  </Stack>
</Steps>
```

## Cuándo usarlo

- Una parada que se cuenta por partes: cinco tarjetas que aparecen una a una, un diagrama que se enciende por fases, una lista que crece.
- Un anillo (Cycle), una hoja (Sheet) o una barra (ProgressBar) que reaccionan al paso.

## Cuándo no

- Una parada que se lee entera de un vistazo.
- Para esconder contenido que el lector debería tener siempre: lo oculto sigue en el DOM pero fuera del lector de pantalla hasta que llega.

## Cómo se recorre

Al llegar la parada se enciende el paso 0 y lo demás espera a la flecha. Con el bloque a la vista (entre el 25 % y el 75 % de la ventana), → ↓ Av Pág o Espacio encienden el siguiente paso; ← ↑ Re Pág o Mayús + Espacio vuelven al anterior. El teclado se escucha en fase de captura, así que va **antes** que el paso de diapositivas de Deck. Cuando el paso actual es el último, la flecha vuelve a ser de Deck.

La rueda hace lo mismo que la flecha si el Deck que lo contiene tiene `wheel="stops"` (lo de siempre): cada gesto enciende un paso y, acabados, pasa de parada. Con `wheel="free"`, la rueda hace scroll y los pasos solo avanzan con el teclado. Steps no tiene opción propia: la hereda del Deck. Fuera de un Deck, la rueda no enciende pasos.

## Estados

El bloque expone `data-current` con el paso actual, para que lo que haya dentro (tarjetas que se atenúan, un anillo) pueda reaccionar por CSS o con el hook `useSteps()`.

## Decisiones de diseño

### Un solo teclado

No hay otro mando: los pasos se recorren con las mismas teclas (y la misma rueda) que la charla, y el bloque las cede cuando se acaba. Quien presenta no tiene que pensar en qué está pulsando.

### Lo oculto no se lee

Un paso apagado va con `aria-hidden`: el lector de pantalla oye lo mismo que ve la sala, en el mismo orden.

## Accesibilidad

- Los pasos apagados están ocultos para el lector hasta que se encienden.
- Con `prefers-reduced-motion` no hay transición: aparecen sin moverse.
- El bloque no roba el teclado dentro de un campo (texto, `select`…) ni con un diálogo abierto. Con el foco en un botón, un `summary` o una casilla, Espacio pulsa el control; las flechas siguen pasando de paso. En un enlace, Espacio pasa de paso.

## Uso

**Do**

- `total` igual al último `from`.
- Un paso por idea.

**Don't**

- Más de ocho pasos en una parada.
- Dos Steps a la vista a la vez.

## Equivalencias

En las charlas es `[data-pasos]`, `.paso[data-paso][data-hasta]`, `.pila-paneles` y `.oculta-total` (CSS propio de la charla y `navegacion-540.js`, apartado 6b).
