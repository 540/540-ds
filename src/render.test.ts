import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { afterEach, describe, expect, it } from 'vitest';
import { TagError, renderTalk } from '../scripts/render/index.mjs';

const root = path.resolve(import.meta.dirname, '..');
const pieces = path.join(root, 'pieces');
const baseDir = path.join(root, 'src/assets/samples');
const render = (source: string) => renderTalk(source, { pieces, baseDir, origin: 'test' });
const kb = (html: string) => `${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`;

const STATIC_TALK = `
<title>Solo piezas estáticas</title>
<rev-block-title id="bloque-1" ordinal="01" title="Lo que <strong>medimos</strong>" photo='{"src":"textura-fachada-lamas.webp","alt":"Fachada de hormigón"}'></rev-block-title>
<rev-slide id="cifras">
  <rev-section-header title="Tres cifras" description="Lo que cambió en un año."></rev-section-header>
  <rev-grid>
    <rev-grid-item span="6"><rev-metric value="20 %" label="Menos tiempo"></rev-metric></rev-grid-item>
    <rev-grid-item span="6">
      <rev-card title="Una tarjeta">
        <rev-text measure="half">Con <strong>negrita</strong> y <code>código</code>.</rev-text>
      </rev-card>
    </rev-grid-item>
  </rev-grid>
  <rev-simple-list items='["Uno", "Dos con <em>énfasis</em>"]'></rev-simple-list>
</rev-slide>`;

const DECK_TALK = `
<title>Charla con Deck</title>
<rev-deck items='[{"href":"#bloque-1","label":"Bloque"}]' footer='{"tagline":"Hacemos <strong>software</strong>.","copyright":"© 2026 540"}' storage-key="">
  <rev-cover title='["Una charla","de prueba"]' event="Open space · marzo 2026" photo='{"src":"paisaje-canon-oscuro.webp","alt":"Cañón"}'></rev-cover>
  <rev-block-title id="bloque-1" ordinal="01" title="El bloque" photo='{"src":"textura-fachada-lamas.webp","alt":"Fachada"}'></rev-block-title>
  <rev-slide id="pasos">
    <rev-steps total="2">
      <rev-step from="0"><rev-text variant="title-m">Primero</rev-text></rev-step>
      <rev-step from="1"><rev-count value="1234" suffix=" €"></rev-count></rev-step>
      <rev-step from="2">
        <rev-schema-frame caption="Un esquema">
          <rev-schema view-box="0 0 1200 300" title="Flujo" guided>
            <rev-schema-layer step="2" label="Caja">
              <rect class="node" x="10" y="10" width="300" height="90" rx="12"/>
              <text class="nodeText" x="160" y="66" text-anchor="middle">Caja</text>
            </rev-schema-layer>
          </rev-schema>
        </rev-schema-frame>
      </rev-step>
    </rev-steps>
  </rev-slide>
  <rev-slide id="tesis" tone="raised">
    <rev-statements>
      <template slot="sentences">Una idea.</template>
      <template slot="sentences">Otra <strong>idea</strong>.</template>
    </rev-statements>
  </rev-slide>
  <rev-closing sentence="Cerramos <strong>aquí</strong>." punchline="Fin."></rev-closing>
</rev-deck>`;

async function problems(source: string): Promise<string> {
  try {
    await render(source);
  } catch (error) {
    if (error instanceof TagError) return error.message;
    throw error;
  }
  throw new Error('expected the document to be rejected');
}

async function open(html: string) {
  const errors: string[] = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('error', (...args: unknown[]) => errors.push(args.map(String).join(' ')));
  virtualConsole.on('warn', (...args: unknown[]) => errors.push(args.map(String).join(' ')));
  virtualConsole.on('jsdomError', (e: Error) => errors.push(String(e.stack ?? e)));
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'http://localhost/',
    virtualConsole,
    beforeParse(win) {
      class NoopObserver {
        observe(_target?: Element) {}
        unobserve() {}
        disconnect() {}
        takeRecords() {
          return [];
        }
      }
      class SeenObserver extends NoopObserver {
        callback: (entries: unknown[], observer: unknown) => void;
        constructor(callback: (entries: unknown[], observer: unknown) => void) {
          super();
          this.callback = callback;
        }
        observe(target: Element) {
          setTimeout(() => this.callback([{ isIntersecting: true, target }], this));
        }
      }
      const w = win as unknown as Record<string, unknown>;
      w.IntersectionObserver = SeenObserver;
      w.ResizeObserver = NoopObserver;
      w.matchMedia = (media: string) => ({ matches: false, media, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
      w.scrollTo = () => {};
      w.CSS = { escape: (s: string) => s.replace(/[^\w-]/g, (c) => `\\${c}`), supports: () => false };
      win.HTMLElement.prototype.scrollTo = () => {};
      win.Element.prototype.getBoundingClientRect = () => ({ top: 100, bottom: 500, left: 0, right: 800, width: 800, height: 400, x: 0, y: 100, toJSON() {} });
    },
  });
  await new Promise((resolve) => dom.window.addEventListener('load', resolve));
  await new Promise((resolve) => setTimeout(resolve, 200));
  return { dom, errors };
}

describe('renderTalk', () => {
  it('renders a talk with only static components as HTML and CSS, with no JS', async () => {
    const { html, version, islands, scripts } = await render(STATIC_TALK);
    console.log(`static talk: ${kb(html)}`);
    expect(scripts).toBe(false);
    expect(islands).toEqual([]);
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toContain('<ds-island');
    expect(html).toContain(`<meta name="540-ds-version" content="${version}">`);
    expect(html).toContain('<title>Solo piezas estáticas</title>');
    expect(html).toMatch(/<h2[^>]*>Lo que <strong>medimos<\/strong><\/h2>/);
    expect(html).toContain('<li');
    expect(html).toContain('<em>énfasis</em>');
    expect(html).toMatch(/<img[^>]+src="data:image\/webp;base64,/);
    expect(html).toContain('url(data:font/woff2;base64,');
    expect(html).not.toMatch(/\.Deck_/);
  });

  it('renders a talk with a Deck that hydrates every island with no errors', async () => {
    const { html, islands, scripts, warnings } = await render(DECK_TALK);
    console.log(`deck talk: ${kb(html)}`);
    expect(scripts).toBe(true);
    expect(warnings).toEqual([]);
    expect(islands).toEqual(['Deck', 'Statements', 'Steps']);
    expect(html.match(/<script>/g)).toHaveLength(6);

    const { dom, errors } = await open(html);
    const doc = dom.window.document;
    const found = Array.from(doc.querySelectorAll<HTMLElement>('ds-island'));
    expect(errors).toEqual([]);
    expect(found.map((el) => el.dataset.c)).toEqual(['Deck', 'Steps', 'Statements']);
    for (const el of found) expect('__k' in el).toBe(true);
    expect(doc.querySelector('[data-deck] svg rect')?.getAttribute('class')).toMatch(/^Schema_node_/);

    const counter = () => Array.from(doc.querySelectorAll('[data-steps] span[aria-hidden="true"]')).map((el) => el.textContent ?? '').find((t) => t.includes('€'));
    expect(counter()).toBe('0 €');
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 1700));
    expect(counter()).toMatch(/^1\.?234 €$/);
    dom.window.close();
  });

  it('puts what follows the steps inside the Steps island and the rest in slots', async () => {
    const { html } = await render(DECK_TALK);
    const props = JSON.parse(html.match(/<ds-island data-c="Steps"[^>]*data-p="([^"]*)"/)![1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&'));
    expect(props.children[0]).toEqual({ $el: 'Step', p: { from: 0, children: { $slot: expect.any(String) } } });
    expect(props.children[1]).toEqual({ $el: 'Step', p: { from: 1, children: { $el: 'Count', p: { value: 1234, suffix: ' €' } } } });
    expect(JSON.stringify(props.children[2])).toContain('{"$el":"rect"');
  });

  it('warns when a static wrapper cuts a piece off its steps', async () => {
    const { warnings } = await render('<rev-steps total="1"><rev-card title="Una"><rev-step from="1"><rev-text>Uno</rev-text></rev-step></rev-card></rev-steps>');
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('<rev-card>');
    expect(warnings[0]).toContain('<rev-grid>');
  });

  it('carries the steps through Stack and Grid, which stay static outside Steps', async () => {
    const { html, islands, warnings } = await render(`
<rev-slide id="tarjetas">
  <rev-steps total="2">
    <rev-stack>
      <rev-section-header title="Dos tarjetas" align="center"></rev-section-header>
      <rev-grid>
        <rev-grid-item span="6"><rev-step from="1"><rev-card title="Uno">Una frase.</rev-card></rev-step></rev-grid-item>
        <rev-grid-item span="6"><rev-step from="2"><rev-card title="Dos">Otra frase.</rev-card></rev-step></rev-grid-item>
      </rev-grid>
    </rev-stack>
  </rev-steps>
</rev-slide>
<rev-slide id="fuera"><rev-grid><rev-grid-item span="12"><rev-text>Fuera de los pasos</rev-text></rev-grid-item></rev-grid></rev-slide>`);
    expect(warnings).toEqual([]);
    expect(islands).toEqual(['Steps']);
    const props = JSON.parse(html.match(/<ds-island data-c="Steps"[^>]*data-p="([^"]*)"/)![1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&'));
    expect(props.children.$el).toBe('Stack');
    expect(JSON.stringify(props.children)).toContain('{"$el":"GridItem","p":{"span":6,"children":{"$el":"Step","p":{"from":1');

    const { dom, errors } = await open(html);
    const doc = dom.window.document;
    const shown = () => Array.from(doc.querySelectorAll('[data-steps] [aria-hidden="true"][inert]')).length;
    expect(errors).toEqual([]);
    expect(doc.querySelectorAll('ds-island')).toHaveLength(1);
    expect(shown()).toBe(2);
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(shown()).toBe(1);
    dom.window.close();
  });

  it('warns when one stop shape passes 30 % of the content stops', async () => {
    const cards = (id: string) => `<rev-slide id="${id}"><rev-grid><rev-grid-item span="6"><rev-card title="Una">Texto.</rev-card></rev-grid-item></rev-grid></rev-slide>`;
    const quote = (id: string) => `<rev-quote id="${id}" sentence="«Una cita.»" author="Alguien"></rev-quote>`;
    const list = (id: string) => `<rev-slide id="${id}"><rev-simple-list items='["Uno"]'></rev-simple-list></rev-slide>`;
    const metric = (id: string) => `<rev-slide id="${id}"><rev-metric value="20 %" label="Menos tiempo"></rev-metric></rev-slide>`;
    const talk = `<rev-deck items='[]' footer='{"tagline":"Pie.","copyright":"© 2026 540"}' storage-key="">${[cards('a'), quote('b'), cards('c'), list('d'), cards('e'), metric('f')].join('')}</rev-deck>`;
    const { warnings } = await render(talk);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('3 of 6 content stops (50 %)');
    expect(warnings[0]).toContain('a, c, e');
  });

  it('warns when two stops in a row have the same shape, whatever their copy', async () => {
    const list = (id: string, item: string) => `<rev-slide id="${id}"><rev-simple-list items='["${item}"]'></rev-simple-list></rev-slide>`;
    const { warnings } = await render(`<rev-deck items='[]' footer='{"tagline":"Pie.","copyright":"© 2026 540"}' storage-key="">${list('uno', 'Uno')}${list('dos', 'Dos')}</rev-deck>`);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('two stops in a row with the same shape');
    expect(warnings[0]).toContain('uno and dos');
  });

  it('warns about a big photo with a sentence under it', async () => {
    const photo = `<rev-slide id="foto"><rev-stack><rev-image src="arquitectura-soportales-sombras.webp" alt="Una foto" ratio="2:1"></rev-image><rev-text variant="statement">Una frase.</rev-text></rev-stack></rev-slide>`;
    const { warnings } = await render(`<rev-deck items='[]' footer='{"tagline":"Pie.","copyright":"© 2026 540"}' storage-key="">${photo}</rev-deck>`);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('foto is a big photo with a sentence');
  });

  it('warns when the text beside a photo is aligned to the start', async () => {
    const slide = `<rev-slide id="lado"><rev-grid><rev-grid-item span="7"><rev-section-header title="Un título" description="Una frase." align="start"></rev-section-header></rev-grid-item><rev-grid-item span="5"><rev-image src="arquitectura-soportales-sombras.webp" alt="Una foto" ratio="1:1"></rev-image></rev-grid-item></rev-grid></rev-slide>`;
    const { warnings } = await render(`<rev-deck items='[]' footer='{"tagline":"Pie.","copyright":"© 2026 540"}' storage-key="">${slide}</rev-deck>`);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('lado aligns the text beside its photo to the start');
  });

  it('warns about misspelled words in a Spanish talk, with suggestions', async () => {
    const { warnings } = await render('<rev-slide id="uno"><rev-section-header title="Una chalra sobre el proyceto" description="Con Zubiarte, MainQueueFault y un card sorting en el Open space."></rev-section-header><rev-text>Un <code>npm run rendr</code> y el proyceto otra vez.</rev-text></rev-slide>');
    expect(warnings).toHaveLength(2);
    expect(warnings[0]).toContain('"chalra"');
    expect(warnings[1]).toContain('"proyceto"');
    expect(warnings[1]).toContain('2 times');
    expect(warnings[1]).toContain('"proyecto"');
  });

  it('does not check the spelling of a talk in another language', async () => {
    const { warnings } = await renderTalk('<rev-text>Una chalra.</rev-text>', { pieces, baseDir, origin: 'test', lang: 'en' });
    expect(warnings).toEqual([]);
  });

  it('fails loudly on unknown tags, props and values, listing every problem', async () => {
    const message = await problems(`
      <rev-slyde id="x"></rev-slyde>
      <rev-slide id="y" tone="loud" storageKey="a" class="c">
        <div>hola</div>
        <rev-text style="color: red">x</rev-text>
        <rev-cover title='["a"]' photo='{"src":"paisaje-canon-oscuro.webp","alt":"a","extra":1}'></rev-cover>
        <rev-dialog open title="x">y</rev-dialog>
        <rev-count></rev-count>
        <rev-grid-item span="13">x</rev-grid-item>
        <rev-bars label="b" rows='{"label":"x"}'></rev-bars>
        <rev-logo>texto</rev-logo>
      </rev-slide>`);
    expect(message).toContain('12 problems');
    expect(message).toContain('unknown tag <rev-slyde> (did you mean <rev-slide>?)');
    expect(message).toContain('tone is one of default, raised, not "loud"');
    expect(message).toContain('has no attribute "storageKey"');
    expect(message).toContain('has no attribute "class"');
    expect(message).toContain('<div> is not allowed');
    expect(message).toContain('<rev-text> has no attribute "style"');
    expect(message).toContain('photo has no field "extra"');
    expect(message).toContain('<rev-dialog> cannot be used from a tag');
    expect(message).toContain('<rev-count> needs "value"');
    expect(message).toContain('span is one of 1, 2, 3');
    expect(message).toContain('rows is a list');
    expect(message).toContain('<rev-logo> takes no content');
    expect(message).not.toContain('needs "rows"');
  });

  it('checks a JSON prop value against its type, field by field, and reports the first misfit of each attribute as a problem', async () => {
    const message = await problems(`
      <rev-slide id="s">
        <rev-flow steps='[{"label":"a","highlighted":"yes"},{"highlighted":true}]'></rev-flow>
        <rev-bars label="b" rows='[{"label":"x","value":"3"}]'></rev-bars>
      </rev-slide>`);
    expect(message).toContain('test has 2 problems:');
    expect(message).toContain('test 3:19: <rev-flow> steps[0].highlighted is true or false, not "yes"');
    expect(message).not.toContain('steps[1]');
    expect(message).toContain('rows[0].value is a number, not "3"');
  });

  it('lists every attribute value it cannot read instead of stopping at the first', async () => {
    const message = await problems(`
      <rev-slide id="y">
        <rev-button disabled="maybe">x</rev-button>
        <rev-bars label="b" rows='{oops'></rev-bars>
        <rev-count value></rev-count>
      </rev-slide>`);
    expect(message).toContain('3 problems');
    expect(message).toContain('disabled is true or false, not "maybe"');
    expect(message).toContain('rows takes JSON');
    expect(message).toContain('could not read "{oops"');
    expect(message).toContain('value needs a value');
  });

  it('rejects an unknown character entity with a TagError naming it and its position', async () => {
    const message = await problems(`<rev-text>Uno &bogus; dos</rev-text>`);
    expect(message).toContain('test has 1 problem');
    expect(message).toMatch(/test 1:11: unknown entity &bogus;/);
  });

  it('rejects what would not work offline', async () => {
    expect(await problems(`<rev-image src="https://example.com/a.webp" alt="a"></rev-image>`)).toContain('remote image');
    expect(await problems(`<rev-image src="no-such-photo.webp" alt="a"></rev-image>`)).toContain('image not found');
  });

  it('lists an image path with a malformed % escape next to the other problems', async () => {
    const message = await problems(`<rev-image src="100%.png" alt="a"></rev-image>\n<rev-slyde></rev-slyde>`);
    expect(message).toContain('test has 2 problems');
    expect(message).toMatch(/test 1:12: .*invalid image path: 100%\.png/);
    expect(message).toContain('test 2:1: unknown tag <rev-slyde>');
  });

  it('rejects a page whose styles would load a file from outside', async () => {
    const cache = path.join(root, 'node_modules/.cache');
    mkdirSync(cache, { recursive: true });
    const copy = mkdtempSync(path.join(cache, 'pieces-'));
    try {
      cpSync(pieces, copy, { recursive: true });
      const manifest = JSON.parse(readFileSync(path.join(copy, 'manifest.json'), 'utf8'));
      appendFileSync(path.join(copy, manifest.base.css), "\n.remote { background: url('https://example.com/a.webp'); }\n");
      const rendering = renderTalk(STATIC_TALK, { pieces: copy, baseDir, origin: 'test' });
      await expect(rendering).rejects.toBeInstanceOf(TagError);
      await expect(rendering).rejects.toThrow('the page would need files from outside: https://example.com/a.webp');
    } finally {
      rmSync(copy, { recursive: true, force: true });
    }
  });

  it('rejects a call without the pieces folder before reading anything', async () => {
    await expect(renderTalk('<rev-text>Hola.</rev-text>', {} as never)).rejects.toThrow('renderTalk needs the pieces folder');
    await expect(renderTalk('<rev-text>Hola.</rev-text>', { pieces: '' })).rejects.toThrow('renderTalk needs the pieces folder');
  });

  it('embeds photos of the image library and warns when one repeats', async () => {
    const photo = (alt: string) => `<rev-image src="biblioteca:carretera-costa-atardecer" alt="${alt}"></rev-image>`;
    const { html, warnings } = await render(`${photo('Carretera de costa')}${photo('Otra vez')}`);
    expect(html).toMatch(/<img[^>]+src="data:image\/webp;base64,/);
    expect(html).not.toContain('biblioteca:');
    expect(warnings.join('\n')).toContain('biblioteca:carretera-costa-atardecer is used 2 times');
    expect((await render(photo('Una vez'))).warnings.join('\n')).not.toContain('is used');
  });

  it('rejects an id that is not in the image library, with a suggestion', async () => {
    const message = await problems(`<rev-image src="biblioteca:carretera-costa-atardeser" alt="a"></rev-image>`);
    expect(message).toContain('"carretera-costa-atardeser" is not in the image library');
    expect(message).toContain('did you mean biblioteca:carretera-costa-atardecer?');
  });

  it('ships every photo of the image library with its catalog entry in the manifest', () => {
    const manifest = JSON.parse(readFileSync(path.join(pieces, 'manifest.json'), 'utf8'));
    const catalog = JSON.parse(readFileSync(path.join(root, 'src/images/catalog.json'), 'utf8'));
    expect(manifest.images.map((i: { id: string }) => i.id)).toEqual(catalog.images.map((i: { id: string }) => i.id));
    for (const image of manifest.images) expect(existsSync(path.join(pieces, image.file)), image.file).toBe(true);
  });

  it('rejects drawing outside the Schema vocabulary', async () => {
    const message = await problems(`<rev-schema view-box="0 0 10 10" title="t"><rect class="node red" fill="#fef401"/><rev-text>x</rev-text></rev-schema>`);
    expect(message).toContain('unknown Schema class "red"');
    expect(message).toContain('takes no "fill"');
    expect(message).toContain('<rev-text> cannot go inside a Schema drawing');
  });

  it('gives every component export a tag in the manifest', () => {
    const manifest = JSON.parse(readFileSync(path.join(pieces, 'manifest.json'), 'utf8'));
    const tags = Object.values(manifest.tags as Record<string, { export: string }>).map((t) => t.export).sort();
    const exports = Object.values(manifest.components as Record<string, { exports: string[] }>).flatMap((c) => c.exports).sort();
    expect(tags).toEqual(exports);
    expect(manifest.tags['rev-grid-item']).toMatchObject({ export: 'GridItem', component: 'Grid', props: { span: { required: false } } });
  });
});

describe('renderTalk with a talk written for the browser runtime', () => {
  const runtimePage = (tags: string, attrs = '') => `<!doctype html>
<script type="module" src="https://cdn.jsdelivr.net/npm/@540deg/ds@X.Y.Z/pieces/runtime/runtime.js"></script>
<script type="text/rev"${attrs}>
${tags}
</script>
`;

  it('renders the same page as the plain tag document', async () => {
    const plain = await render(STATIC_TALK);
    const wrapped = await render(runtimePage(STATIC_TALK));
    expect(wrapped.html).toBe(plain.html);
  });

  it('takes the language from data-lang unless the caller sets one', async () => {
    expect((await render(runtimePage(STATIC_TALK, ' data-lang="en"'))).html).toContain('<html lang="en">');
    expect((await renderTalk(runtimePage(STATIC_TALK, ' data-lang="en"'), { pieces, baseDir, lang: 'fr' })).html).toContain('<html lang="fr">');
  });

  it('points errors to the line and column of the file', async () => {
    const message = await problems(runtimePage('<rev-slide id="a">\n  <rev-metirc value="1"></rev-metirc>\n</rev-slide>'));
    expect(message).toContain('test 5:3: unknown tag <rev-metirc>');
  });

  it('rejects content outside the runtime block', async () => {
    expect(await problems(`${runtimePage('<rev-text>Hola</rev-text>')}<p>Suelto</p>`)).toMatch(/the whole talk goes inside it/);
    expect(await problems(`${runtimePage('<rev-text>Hola</rev-text>')}${runtimePage('<rev-text>Otra</rev-text>')}`)).toMatch(/only one <script type="text\/rev">/);
  });

  it('ships the browser runtime with a module for the manifest and for every stylesheet', () => {
    const runtime = path.join(pieces, 'runtime');
    const manifest = JSON.parse(readFileSync(path.join(pieces, 'manifest.json'), 'utf8'));
    expect(existsSync(path.join(runtime, 'runtime.js'))).toBe(true);
    expect(readFileSync(path.join(runtime, 'manifest.js'), 'utf8')).toContain(`"version":"${manifest.version}"`);
    const files = new Set([manifest.base.css, ...Object.values(manifest.components as Record<string, { css: string[] }>).flatMap((c) => c.css)]);
    for (const file of files) expect(existsSync(path.join(runtime, file.replace(/\.css$/, '.js'))), file).toBe(true);
    expect(readFileSync(path.join(runtime, 'css/base.js'), 'utf8')).toContain('url(data:font/woff2;base64,');
  });
});

describe('540-ds-render (the command line)', () => {
  const cli = path.join(root, 'scripts/render/cli.mjs');
  const run = (...args: string[]) => {
    const result = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  };
  const made: string[] = [];
  const tempDir = () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'render-cli-'));
    made.push(dir);
    return dir;
  };
  afterEach(() => {
    for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
  });

  it('prints the usage and exits 0 with --help', () => {
    const { status, stdout } = run('--help');
    expect(status).toBe(0);
    expect(stdout).toMatch(/^usage: 540-ds-render/);
  });

  it('exits 2 with the usage on an unknown option or without exactly one talk', () => {
    for (const args of [['--nope'], [], ['a.rev.html', 'b.rev.html']]) {
      const { status, stderr } = run(...args);
      expect(status, args.join(' ')).toBe(2);
      expect(stderr, args.join(' ')).toContain('usage: 540-ds-render');
    }
  });

  it('prints the tag contract with --contract and the version with --version', () => {
    const contract = run('--contract');
    expect(contract.status).toBe(0);
    expect(contract.stdout).toBe(readFileSync(path.join(root, 'scripts/render/CONTRATO.md'), 'utf8'));
    const version = run('--version', '--pieces', pieces);
    expect(version.status).toBe(0);
    expect(version.stdout.trim()).toBe(JSON.parse(readFileSync(path.join(pieces, 'manifest.json'), 'utf8')).version);
  });

  it('prints the props of the tags named in any spelling, and exits 1 naming the unknown ones', () => {
    const { tags } = JSON.parse(readFileSync(path.join(pieces, 'manifest.json'), 'utf8'));
    const picked = run('--tags', 'GridItem', 'grid-item', 'rev-card', '--pieces', pieces);
    expect(picked.status).toBe(0);
    expect(JSON.parse(picked.stdout)).toEqual({ 'rev-grid-item': tags['rev-grid-item'], 'rev-card': tags['rev-card'] });
    expect(JSON.parse(run('--tags', '--pieces', pieces).stdout)).toEqual(tags);
    const unknown = run('--tags', 'Card', 'Nope', 'Nada', '--pieces', pieces);
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toMatch(/^unknown tags: Nope, Nada\. Known: /);
  });

  it('renders the talk next to it without .rev, or where -o says, and reports what it wrote', () => {
    const dir = tempDir();
    const input = path.join(dir, 'charla.rev.html');
    writeFileSync(input, '<rev-slide id="a"><rev-text>Hola</rev-text></rev-slide>');
    const { status, stderr } = run(input, '--pieces', pieces);
    expect(status).toBe(0);
    expect(readFileSync(path.join(dir, 'charla.html'), 'utf8')).toContain('<html lang="es">');
    expect(stderr).toMatch(/charla\.html: \d+ KB, .+, \d+ components, no JS/);
    const out = path.join(dir, 'otra.html');
    expect(run(input, '-o', out, '--lang', 'en', '--pieces', pieces).status).toBe(0);
    expect(readFileSync(out, 'utf8')).toContain('<html lang="en">');
  });

  it('refuses to overwrite its input and exits 2', () => {
    const dir = tempDir();
    const input = path.join(dir, 'charla.html');
    writeFileSync(input, STATIC_TALK);
    const { status, stderr } = run(input, '--pieces', pieces);
    expect(status).toBe(2);
    expect(stderr).toContain('the output would overwrite');
    expect(readFileSync(input, 'utf8')).toBe(STATIC_TALK);
  });

  it('prints only the message of a rejected talk, writes nothing and exits 1', () => {
    const dir = tempDir();
    const input = path.join(dir, 'mala.rev.html');
    writeFileSync(input, '<rev-metirc value="1"></rev-metirc>');
    const { status, stderr } = run(input, '--pieces', pieces);
    expect(status).toBe(1);
    expect(stderr).toContain('unknown tag <rev-metirc>');
    expect(stderr).not.toMatch(/\n\s+at /);
    expect(existsSync(path.join(dir, 'mala.html'))).toBe(false);
  });

  it('lets any other error escape uncaught: a missing talk ends with exit 1 and a stack trace', () => {
    const dir = tempDir();
    const input = path.join(dir, 'falta.rev.html');
    const { status, stdout, stderr } = run(input, '--pieces', pieces);
    expect(status).toBe(1);
    expect(stdout).toBe('');
    expect(stderr).toContain('ENOENT');
    expect(stderr).toMatch(/\n\s+at /);
    expect(existsSync(path.join(dir, 'falta.html'))).toBe(false);
  });
});

describe('540-ds-render output through a pipe', () => {
  const cli = path.join(root, 'scripts/render/cli.mjs');
  const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args, '--pieces', pieces], { encoding: 'utf8' });

  // Only macOS can catch a regression here: on Linux, Node writes to pipes synchronously
  it('prints the whole contract and the props of every tag', () => {
    const contract = run('--contract');
    expect(contract.status).toBe(0);
    expect(contract.stdout).toBe(readFileSync(path.join(root, 'scripts/render/CONTRATO.md'), 'utf8'));
    const tags = run('--tags');
    expect(tags.status).toBe(0);
    expect(JSON.parse(tags.stdout)).toEqual(JSON.parse(readFileSync(path.join(pieces, 'manifest.json'), 'utf8')).tags);
  });

  it('ends quietly when the reader closes early', async () => {
    const child = spawn(process.execPath, [cli, '--tags', '--pieces', pieces], { stdio: ['ignore', 'pipe', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (chunk) => (stderr += chunk));
    child.stdout.destroy();
    const [code] = await once(child, 'close');
    expect({ code, stderr }).toEqual({ code: 0, stderr: '' });
  });
});

describe('540-ds-render (the command line)', () => {
  const cli = path.join(root, 'scripts/render/cli.mjs');
  const run = (...args: string[]) => {
    const result = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });
    return { status: result.status, stdout: result.stdout, stderr: result.stderr };
  };
  const made: string[] = [];
  const tempDir = () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'render-cli-'));
    made.push(dir);
    return dir;
  };
  afterEach(() => {
    for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
  });

  it('prints the usage and exits 0 with --help', () => {
    const { status, stdout } = run('--help');
    expect(status).toBe(0);
    expect(stdout).toMatch(/^usage: 540-ds-render/);
  });

  it('exits 2 with the usage on an unknown option or without exactly one talk', () => {
    for (const args of [['--nope'], [], ['a.rev.html', 'b.rev.html']]) {
      const { status, stderr } = run(...args);
      expect(status, args.join(' ')).toBe(2);
      expect(stderr, args.join(' ')).toContain('usage: 540-ds-render');
    }
  });

  it('prints the tag contract with --contract and the version with --version', () => {
    const contract = run('--contract');
    expect(contract.status).toBe(0);
    expect(contract.stdout).toBe(readFileSync(path.join(root, 'scripts/render/CONTRATO.md'), 'utf8'));
    const version = run('--version', '--pieces', pieces);
    expect(version.status).toBe(0);
    expect(version.stdout.trim()).toBe(JSON.parse(readFileSync(path.join(pieces, 'manifest.json'), 'utf8')).version);
  });

  it('prints the props of the tags named in any spelling, and exits 1 naming the unknown ones', () => {
    const { tags } = JSON.parse(readFileSync(path.join(pieces, 'manifest.json'), 'utf8'));
    const picked = run('--tags', 'GridItem', 'grid-item', 'rev-card', '--pieces', pieces);
    expect(picked.status).toBe(0);
    expect(JSON.parse(picked.stdout)).toEqual({ 'rev-grid-item': tags['rev-grid-item'], 'rev-card': tags['rev-card'] });
    expect(JSON.parse(run('--tags', '--pieces', pieces).stdout)).toEqual(tags);
    const unknown = run('--tags', 'Card', 'Nope', 'Nada', '--pieces', pieces);
    expect(unknown.status).toBe(1);
    expect(unknown.stderr).toMatch(/^unknown tags: Nope, Nada\. Known: /);
  });

  it('renders the talk next to it without .rev, or where -o says, and reports what it wrote', () => {
    const dir = tempDir();
    const input = path.join(dir, 'charla.rev.html');
    writeFileSync(input, '<rev-slide id="a"><rev-text>Hola</rev-text></rev-slide>');
    const { status, stderr } = run(input, '--pieces', pieces);
    expect(status).toBe(0);
    expect(readFileSync(path.join(dir, 'charla.html'), 'utf8')).toContain('<html lang="es">');
    expect(stderr).toMatch(/charla\.html: \d+ KB, .+, \d+ components, no JS/);
    const out = path.join(dir, 'otra.html');
    expect(run(input, '-o', out, '--lang', 'en', '--pieces', pieces).status).toBe(0);
    expect(readFileSync(out, 'utf8')).toContain('<html lang="en">');
  });

  it('refuses to overwrite its input and exits 2', () => {
    const dir = tempDir();
    const input = path.join(dir, 'charla.html');
    writeFileSync(input, STATIC_TALK);
    const { status, stderr } = run(input, '--pieces', pieces);
    expect(status).toBe(2);
    expect(stderr).toContain('the output would overwrite');
    expect(readFileSync(input, 'utf8')).toBe(STATIC_TALK);
  });

  it('prints only the message of a rejected talk, writes nothing and exits 1', () => {
    const dir = tempDir();
    const input = path.join(dir, 'mala.rev.html');
    writeFileSync(input, '<rev-metirc value="1"></rev-metirc>');
    const { status, stderr } = run(input, '--pieces', pieces);
    expect(status).toBe(1);
    expect(stderr).toContain('unknown tag <rev-metirc>');
    expect(stderr).not.toMatch(/\n\s+at /);
    expect(existsSync(path.join(dir, 'mala.html'))).toBe(false);
  });
});
