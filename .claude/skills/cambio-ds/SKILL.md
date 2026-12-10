---
name: cambio-ds
description: >-
  Hace un cambio de diseño en el sistema de diseño de 540 pedido en lenguaje natural y lo deja listo para revisar:
  crea la rama, cambia el componente (o crea uno nuevo) con sus historias y su ficha según las convenciones, pasa
  todas las comprobaciones, enseña el resultado en Storybook y abre la PR explicada en lenguaje de diseño. Si el
  cambio necesita infraestructura, para y redacta una issue para el equipo técnico. USAR cuando se pida cambiar o
  crear algo del sistema: "cambia el Card para que…", "quiero un componente nuevo de…", "sube el tamaño del título
  del Cover", "el amarillo de los botones está muy fuerte", "añade una variante pequeña al Button". NO USAR para
  probar la rama con un agente limpio (eso es prueba-540-ds) ni para montar una pieza o una charla con el sistema
  (eso es la skill 540-ds).
argument-hint: [el cambio, p. ej. «sube el tamaño del título del Cover»]
---

# cambio-ds · un cambio de diseño, de la idea a la PR

Quien pide el cambio es diseñadora, no programadora. Ella decide **qué** cambia y valida **con los ojos**; todo lo
técnico es cosa tuya. Por eso:

- Háblale siempre en español y sin jerga. Nada de «tipos», «lint», «SSR», «props» o «refactor» sin traducir: di
  «comprobaciones», «la ficha del componente», «las opciones del componente», «funciona al generar la página».
- Si algo técnico falla, lo arreglas tú. No le hagas preguntas técnicas ni le pidas que elija entre soluciones de
  código. Pregúntale solo lo que es de diseño: cómo se tiene que ver, en qué casos, con qué nombre.
- Cuenta lo que haces en una línea por paso, no en párrafos.

## 1 · Entender el pedido

Si el argumento basta para saber qué cambiar, sigue. Si falta algo de diseño (qué componente, en qué variante, cuánto
más grande), pregúntalo en una sola tanda. Para un componente nuevo necesitas: qué es y para qué sirve, en qué charla
o página se usa, variantes, tamaños y estados («decide tú» vale) y si es átomo, molécula u organismo.

Antes de tocar nada, comprueba que el cambio cabe en las normas (paso 3). Si no cabe, díselo con la norma concreta y
propón la pieza del sistema que lo resuelve, como manda el `CLAUDE.md`.

## 2 · La rama, siempre al día

Ella no hace `pull` ni sabe que existe: tenerlo todo al día es cosa tuya. Al abrir la sesión, el hook
`.claude/hooks/sync.mjs` ya ha descargado lo nuevo de GitHub, ha actualizado `main` si estaba limpia e instalado las
librerías si cambiaron. Si dejó un aviso en el contexto («Repository sync»), hazle caso antes que a nada.

```bash
git fetch origin
git status --short && git branch --show-current
gh pr view --json state,url 2>/dev/null
```

- **Rama terminada** (su PR está mergeada o cerrada, o la rama ya no existe en GitHub): no metas nada nuevo en ella.
  Crea una rama nueva desde `origin/main` (abajo). Si tiene cambios sin guardar, pregúntale qué son antes de moverlos.
- **Rama a medias de este mismo cambio**: sigue en ella, pero antes trae lo nuevo de `main`:

  ```bash
  git merge origin/main
  ```

  Si hay conflictos, resuélvelos tú. Pregúntale solo si el conflicto es de diseño (otra persona cambió lo mismo de
  otra manera), con las dos versiones explicadas en sus términos.
- **En `main` o en una rama que no tiene que ver**: crea una nueva desde `origin/main`, con un nombre legible que
  diga el cambio:

  ```bash
  git checkout -b diseno/<cambio-en-pocas-palabras> origin/main
  ```

  Por ejemplo `diseno/titulo-cover-mas-grande` o `diseno/componente-badge`.
- Si hay cambios sin guardar que no son de este pedido, pregúntale qué son antes de mover nada. No los borres.
- Si después de cambiar de rama o de traer `main` ha cambiado `package-lock.json`, ejecuta `npm install`.

A ella no le cuentes nada de esto salvo que haya una decisión de diseño que tomar.

## 3 · Leer antes de tocar

Lee, enteros, antes del primer cambio:

- `CLAUDE.md` y `README.md`: convenciones y estructura de carpetas.
- `src/docs/normas-charlas.md`: las normas del sistema, obligatorias.
- Del componente que cambias: su carpeta entera, y sobre todo `_docs/<Componente>.md` (cuándo se usa y cuándo no) y
  sus historias. Si es nuevo, un componente parecido del mismo nivel como modelo.
- Si tocas tokens: `src/tokens/` y la parte de tokens del `README.md` (primitivo, semántico y `manifest.ts`).

Reglas que no se saltan:

- **Estructura**: `Componente.tsx`, `Componente.module.css`, `types.ts`, `index.ts`, `Componente.stories.tsx` y
  `_docs/Componente.md`. Un componente nuevo se exporta también en `src/index.ts`.
- **Solo tokens semánticos** (`--color-*`, `--space-*`…) en los componentes, nunca primitivos (`--540-*`) ni valores
  escritos a mano. Si falta un valor, se crea el token (primitivo + semántico + `manifest.ts`).
- **Sin navegador al pintar**: nada de `window`, `document` o `localStorage` mientras el componente se pinta; solo
  dentro de efectos o de respuestas a eventos.
- **Idiomas**: código, nombres de ficheros y comentarios en inglés; fichas `_docs` y descripciones de las historias
  en español.
- **Accesibilidad**: no añadas excepciones `a11y: { test: 'todo' }` nuevas; si una historia falla, se arregla el
  componente.

## 4 · Hacer el cambio

Cambia el componente y todo lo que depende de él:

- Las **historias**: que haya una que enseñe el cambio (una variante nueva tiene su historia; un tamaño nuevo se ve
  en la que ya existe).
- La **ficha** `_docs/<Componente>.md`: lo que diga del aspecto, las opciones o cuándo usarlo tiene que seguir siendo
  verdad. El MCP del sistema se construye con ella: si la ficha miente, los agentes montan mal las piezas.
- Si el cambio afecta a cómo se monta una charla, las normas (`src/docs/normas-charlas.md`) y la plantilla.

### Si hace falta un paquete nuevo

Antes de instalar nada, mira si se puede sin él. **Para iconos**, propón primero copiar solo los SVG que hacen falta
en un fichero del componente, como `src/components/atoms/SocialIcon/paths.ts`, y cuéntale por qué es mejor (no pesa,
no se rompe con una actualización). Si aun así hace falta el paquete:

1. **Licencia**: `npm view <paquete> license`. Valen MIT, ISC, BSD, Apache-2.0 y parecidas permisivas. Si es GPL,
   LGPL, AGPL, sin licencia o rara, no lo instales: explícale que no se puede y busca otra opción.
2. **Tamaño**: `npm view <paquete> dist.unpackedSize dependencies`. Si es grande o arrastra muchas dependencias,
   dilo en la PR y propón alternativas.
3. **Sin navegador**: después de usarlo en el componente, `npm run test:ssr` tiene que pasar (el sistema genera las
   páginas en el servidor). Si el paquete toca el navegador al cargarse, no vale.
4. Instálalo con `npm install <paquete>`.
5. Si el paquete va dentro de lo que se publica (lo usa un componente), añade su aviso de licencia a
   `THIRD_PARTY_NOTICES.txt` con el mismo formato que Preact y Lucide.
6. En la PR, explica en una sección **Dependencia nueva** por qué hace falta, su licencia, su tamaño y que funciona
   sin navegador.

Díselo así: «Necesito añadir una librería. Eso hace que un técnico tenga que revisar la PR antes de entrar; es
normal, no tienes que hacer nada».

### Si hace falta tocar infraestructura

Estas rutas son del equipo técnico (están en `.github/CODEOWNERS`): `mcp/`, `.github/`, `firebase/`,
`firebase.json`, `.firebaserc`, `scripts/`, `package.json` y `package-lock.json` (salvo por instalar un paquete como
arriba), `vite*.config.ts`, `tsconfig*.json`, `.storybook/main.ts`, `.storybook/preview.tsx`, `.oxlintrc.json`,
los tests y los setups de la raíz de `src/` (`src/*.test.ts*`, `src/*.setup.ts`), `.claude/` y `CLAUDE.md`.

Si el cambio exige tocar alguna, **para** y no la toques:

1. Explícale en dos o tres frases, sin jerga, qué parte del sistema habría que cambiar y por qué no es de diseño
   (p. ej. «esto cambia cómo se publica el catálogo en internet; si sale mal, se cae para todo el equipo»).
2. Redacta una issue para el equipo técnico: título claro, qué quiere conseguir ella, qué habría que cambiar y dónde,
   y cómo se sabrá que está bien. Enséñasela.
3. Con su sí, créala con `gh issue create --title "…" --body "…"` y dale el enlace. Si hay una parte del cambio que
   sí es de diseño y no depende de la otra, ofrécele seguir con esa.

## 5 · Comprobar

Pasa todas, en este orden, y arregla lo que falle hasta que pasen:

```bash
npx tsc -p tsconfig.app.json --noEmit
npm run lint
npm run test:ssr
npx vitest run --project=storybook
npm run build-mcp-metadata -- --strict
npm run test:mcp
```

- Si falta Chromium para las pruebas de Storybook: `npx playwright install chromium`.
- Si una comprobación falla por algo que no has tocado, mira si también falla en `origin/main`. Si falla allí, no es
  culpa del cambio: díselo en una línea y apúntalo en la PR.
- No desactives comprobaciones, no añadas excepciones y no borres pruebas para que pasen.
- A ella solo le cuentas el resultado: «Todo en verde» o, si algo no tiene arreglo sin ella, qué decisión de diseño
  hace falta.

## 6 · Enseñárselo

Arranca Storybook en segundo plano (`npm run storybook`, puerto 6006; si hay herramienta de vista previa usa la
configuración `storybook` de `.claude/launch.json`) y espera a que responda `http://localhost:6006`.

- Busca la historia exacta en `http://localhost:6006/index.json` y dale el enlace:
  `http://localhost:6006/?path=/story/<id>`. Si cambia la ficha, también `?path=/docs/<id-del-componente>--docs`.
- Si tienes una herramienta de navegador, haz una captura de la historia y enséñasela. Si hay antes y después,
  mejor las dos.
- Pregúntale si se ve como quería. Si no, vuelve al paso 4 con lo que diga y repite las comprobaciones.

No sigas sin su visto bueno.

## 7 · La PR

1. Guarda el cambio con un mensaje claro en inglés (`git add` solo de los ficheros del cambio, nunca `.env` ni
   `*.local*`):

   ```bash
   git commit -m "feat(Cover): larger title"
   ```

2. Trae lo último de `main` antes de subir, para que la PR no llegue con conflictos:

   ```bash
   git fetch origin && git merge origin/main
   ```

   Si entró algo, resuelve los conflictos como en el paso 2, ejecuta `npm install` si cambió `package-lock.json` y
   vuelve a pasar las comprobaciones del paso 5.
3. Súbelo a su rama: `git push -u origin <rama>`. Nunca a `main`.
4. Abre la PR con `gh pr create --base main --title "…" --body "…"`. El título dice el cambio en español y la
   descripción va en **lenguaje de diseño**:

   ```markdown
   ## Qué cambia
   Lo que se ve distinto, como lo contaría una diseñadora: «El título del Cover pasa de X a Y y ocupa dos líneas
   como mucho».

   ## Por qué
   El motivo que dio ella.

   ## Dónde verlo
   La historia de Storybook (cómo encontrarla: Organismos → Cover → …) y la captura si la hay.

   ## Comprobaciones
   Todas en verde: tipos, lint, render en servidor, pruebas de Storybook y MCP.
   ```

   Añade **Dependencia nueva** si la hay (paso 4). Si el cambio rompe piezas existentes (se quita una opción, cambia
   un nombre), dilo en **Qué cambia**.
5. Dale el enlace de la PR. Las comprobaciones de GitHub se lanzan solas; si fallan, arréglalas tú. Dile que
   alguien del equipo tiene que aprobarla para que entre y que, si se sube algo después de la aprobación, hace falta
   aprobarla otra vez.

## Qué no hacer

- Publicar en npm, desplegar, crear etiquetas o subir a `main`: el hook de `.claude/hooks/guardrails.mjs` lo bloquea
  y además no hace falta. Todo entra por la PR.
- Mergear la PR: la mergea quien la revisa.
- Tocar las rutas de infraestructura (salvo instalar un paquete con el paso 4).
- Saltarse una norma porque ella lo pida: dile cuál es y propón la pieza del sistema que lo resuelve.
