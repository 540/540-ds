import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { describe, expect, it } from 'vitest';
import type { ComponentMeta, LibraryImage, Metadata, Token } from '../types.js';
import { getDesignGuide } from './get-design-guide.js';
import { getPatterns } from './get-patterns.js';
import { getRules } from './get-rules.js';
import { getTemplate } from './get-template.js';
import { getTokens } from './get-tokens.js';
import { tools } from './index.js';
import { listComponents } from './list-components.js';
import { listTemplates } from './list-templates.js';
import { searchComponents } from './search-components.js';
import { searchImages } from './search-images.js';

// The handlers called directly over small hand-built metadata, so the cases the real metadata never
// reaches (a piece type with no rules, an empty guide…) are covered too.

const component = (name: string, level: ComponentMeta['level'], extra: Partial<ComponentMeta> = {}): ComponentMeta => ({
  id: name.toLowerCase(),
  name,
  level,
  path: `src/components/${name}`,
  storybookTitle: null,
  docsUrl: null,
  description: `${name} first sentence. Second sentence.`,
  props: [],
  parts: [],
  constants: {},
  helpers: [],
  stories: [],
  docs: '',
  ...extra,
});

const token = (name: string, category: Token['category'], group: string | null): Token => ({ name, category, group, note: null, value: 'x', resolved: 'x' });

const image = (id: string, extra: Partial<LibraryImage> = {}): LibraryImage => ({
  id,
  ref: `biblioteca:${id}`,
  kind: 'imagen',
  topics: [],
  description: '',
  tone: 'neutra',
  orientation: 'horizontal',
  width: 200,
  height: 100,
  author: 'A',
  preview: `p/${id}`,
  ...extra,
} as LibraryImage);

function fakeMetadata(extra: Partial<Metadata> = {}): Metadata {
  return {
    version: '9.9.9',
    components: {},
    tokens: { color: [], measure: [], typography: [] },
    templates: {},
    rules: {},
    designGuide: { source: 'src/docs/diseno.md', content: '' },
    images: [],
    ...extra,
  } as unknown as Metadata;
}

const body = (r: CallToolResult) => (r.content[0] as { text: string }).text;
const parsed = (r: CallToolResult) => JSON.parse(body(r));
const run = (tool: { handler: (input: never, m: Metadata) => CallToolResult }, input: object, m: Metadata) =>
  tool.handler(input as never, m);

const talkTemplate = {
  pieceType: 'talk',
  component: 'TalkTemplate',
  path: 'src/templates/TalkTemplate',
  docs: 'docs',
  shell: { code: '<Deck />', dependencies: '' },
  stops: [
    { id: 'portada', block: null, component: 'Cover', components: ['Cover'], title: 'P', code: 'c', dependencies: 'd', sampleAssets: {} },
    { id: 'cifras', block: { ordinal: '04', title: 'Datos' }, component: 'Slide', components: ['Count'], title: null, code: 'c', dependencies: 'd', sampleAssets: {} },
  ],
  patterns: [
    { need: 'Una cita célebre', piece: '`Quote`', never: 'n', components: ['Quote'], stops: ['cita'] },
    { need: 'Cifras', piece: '`Count`', never: 'n', components: ['Count'], stops: ['cifras'] },
  ],
};

describe('mcp tool handlers', () => {
  it('registers every tool once, by a unique name', () => {
    const names = tools.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual([
      'get-design-guide',
      'list-templates',
      'get-rules',
      'get-template',
      'get-patterns',
      'get-template-stops',
      'list-components',
      'search-components',
      'get-component',
      'get-component-docs',
      'get-component-stories',
      'get-tokens',
      'search-images',
    ]);
  });

  it('get-rules answers with source and version, or an error listing the piece types that have rules', () => {
    const none = run(getRules, { pieceType: 'talk' }, fakeMetadata());
    expect(none.isError).toBe(true);
    expect(body(none)).toBe('No rules for "talk" (available: none).');
    const m = fakeMetadata({ rules: { talk: { source: 'src/docs/n.md', content: 'RULES' } } } as Partial<Metadata>);
    expect(body(run(getRules, { pieceType: 'talk' }, m))).toBe('Source: src/docs/n.md (design system 9.9.9)\n\nRULES');
  });

  it('get-design-guide errors when the guide is empty, and otherwise returns it with its source', () => {
    const empty = run(getDesignGuide, {}, fakeMetadata());
    expect(empty.isError).toBe(true);
    expect(body(empty)).toBe('No design guide yet (expected at src/docs/diseno.md).');
    const m = fakeMetadata({ designGuide: { source: 'g.md', content: 'GUIDE' } });
    expect(body(run(getDesignGuide, {}, m))).toBe('Source: g.md (design system 9.9.9)\n\nGUIDE');
  });

  it('get-template errors for a piece type with no template, and otherwise indexes its stops without code', () => {
    const none = run(getTemplate, { pieceType: 'talk' }, fakeMetadata());
    expect(none.isError).toBe(true);
    expect(body(none)).toBe('No template for "talk" (available: none).');
    const result = parsed(run(getTemplate, { pieceType: 'talk' }, fakeMetadata({ templates: { talk: talkTemplate } } as Partial<Metadata>)));
    expect(result).toEqual({
      pieceType: 'talk',
      component: 'TalkTemplate',
      docs: 'docs',
      shell: { code: '<Deck />', dependencies: '' },
      stops: [
        { id: 'portada', block: null, component: 'Cover', title: 'P', components: ['Cover'] },
        { id: 'cifras', block: '04 · Datos', component: 'Slide', title: null, components: ['Count'] },
      ],
    });
  });

  it('get-patterns errors with no patterns, filters by need ignoring accents and short words, and hints when none match', () => {
    expect(run(getPatterns, { pieceType: 'talk' }, fakeMetadata()).isError).toBe(true);
    const m = fakeMetadata({ templates: { talk: talkTemplate } } as Partial<Metadata>);
    expect(parsed(run(getPatterns, { pieceType: 'talk' }, m)).patterns).toHaveLength(2);
    expect(parsed(run(getPatterns, { pieceType: 'talk', need: 'CÉLEBRE' }, m)).patterns.map((p: { piece: string }) => p.piece)).toEqual(['`Quote`']);
    expect(parsed(run(getPatterns, { pieceType: 'talk', need: 'un de' }, m)).patterns).toHaveLength(2);
    const none = parsed(run(getPatterns, { pieceType: 'talk', need: 'submarino' }, m));
    expect(none.patterns).toEqual([]);
    expect(none.hint).toBe('No pattern matched. Call get-patterns without need to see them all.');
  });

  it('list-templates lists only the tools that have data for each piece type', () => {
    expect(parsed(run(listTemplates, {}, fakeMetadata())).templates[0].tools).toEqual([]);
    const partial = fakeMetadata({ templates: { talk: { ...talkTemplate, patterns: [] } } } as Partial<Metadata>);
    const result = parsed(run(listTemplates, {}, partial));
    expect(result).toMatchObject({ version: '9.9.9', count: 1 });
    expect(result.templates[0].tools).toEqual(['get-template', 'get-template-stops']);
  });

  it('get-tokens filters by category and by a case-insensitive text in name or group', () => {
    const m = fakeMetadata({
      tokens: { color: [token('--color-text', 'color', 'Text')], measure: [token('--space-1', 'measure', null)], typography: [token('--font-x', 'typography', 'Body')] },
    });
    expect(parsed(run(getTokens, {}, m)).count).toBe(3);
    expect(parsed(run(getTokens, { category: 'measure' }, m)).tokens.map((t: Token) => t.name)).toEqual(['--space-1']);
    expect(parsed(run(getTokens, { query: 'BODY' }, m)).tokens.map((t: Token) => t.name)).toEqual(['--font-x']);
  });

  it('list-components gives a first-sentence description, from the first part when the component has none, and lists parts', () => {
    const m = fakeMetadata({
      components: {
        a: component('Alpha', 'atom'),
        g: component('Grid', 'organism', { description: null, parts: [{ name: 'GridItem', description: 'An item. More.', props: [] }] }),
      },
    });
    const result = parsed(run(listComponents, {}, m));
    expect(result.components).toEqual([
      { name: 'Alpha', level: 'atom', description: 'Alpha first sentence.' },
      { name: 'Grid', level: 'organism', description: 'An item.', parts: ['GridItem'] },
    ]);
    expect(parsed(run(listComponents, { level: 'atom' }, m)).count).toBe(1);
  });

  it('search-components ranks a name match first, keeps at most 8 and hints when nothing matches', () => {
    const many = Object.fromEntries(
      Array.from({ length: 10 }, (_, i) => [`c${i}`, component(`Thing${i}`, 'atom', { description: 'shows a quote' })]),
    );
    const m = fakeMetadata({ components: { ...many, q: component('Quote', 'molecule') } });
    const result = parsed(run(searchComponents, { query: 'quote' }, m));
    expect(result.results).toHaveLength(8);
    expect(result.results[0].name).toBe('Quote');
    const none = parsed(run(searchComponents, { query: 'zzz' }, m));
    expect(none).toEqual({ query: 'zzz', results: [], hint: 'Nothing matched. Call list-components to see everything.' });
  });

  it('search-images matches Spanish stems, ranks topics first, filters, excludes refs and limits', () => {
    const m = fakeMetadata({
      images: [
        image('b-camino', { topics: ['camino'] }),
        image('a-otro', { description: 'un camino largo' }),
        image('c-vertical', { topics: ['camino'], orientation: 'vertical' }),
        image('d-nada'),
      ],
    });
    const result = parsed(run(searchImages, { query: 'caminos', limit: 8 }, m));
    expect(result.total).toBe(3);
    expect(result.images.map((i: { id: string }) => i.id)).toEqual(['b-camino', 'c-vertical', 'a-otro']);
    expect(result.images[0].size).toBe('200×100');
    const filtered = parsed(run(searchImages, { query: 'camino', orientation: 'horizontal', exclude: ['biblioteca:b-camino'], limit: 8 }, m));
    expect(filtered.images.map((i: { id: string }) => i.id)).toEqual(['a-otro']);
    expect(parsed(run(searchImages, { limit: 2 }, m))).toMatchObject({ total: 4 });
    expect(parsed(run(searchImages, { limit: 2 }, m)).images).toHaveLength(2);
    expect(parsed(run(searchImages, { query: 'submarino', limit: 8 }, m)).hint).toMatch(/^No photo matched\. .*the library has 4 photos/);
  });
});
