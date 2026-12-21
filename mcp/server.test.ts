import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpError, type CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { beforeAll, describe, expect, it } from 'vitest';
import { buildMetadata } from '../scripts/build-mcp-metadata.js';
import { PIECE_TYPES } from './piece-types.js';
import { createServer } from './server.js';
import { SKILLS_EXTENSION } from './skills.js';
import type { Metadata } from './types.js';

// A real MCP client talking to the server in memory, over metadata built from the current code.
let metadata: Metadata;
let client: Client;

beforeAll(async () => {
  metadata = buildMetadata();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createServer(metadata).connect(serverTransport);
  client = new Client({ name: 'test', version: '0.0.0' });
  await client.connect(clientTransport);
}, 60_000);

async function call(name: string, args: Record<string, unknown> = {}) {
  const result = (await client.callTool({ name, arguments: args })) as CallToolResult;
  const first = result.content[0];
  const body = first?.type === 'text' ? first.text : '';
  return { isError: result.isError ?? false, body, json: () => JSON.parse(body) };
}

describe('metadata', () => {
  it('describes every component with its sheet and at least one story', () => {
    const components = Object.values(metadata.components);
    expect(components.length).toBeGreaterThanOrEqual(54);
    for (const c of components) {
      expect(c.description ?? c.parts[0]?.description, c.name).toBeTruthy();
      expect(c.docs, c.name).not.toBe('');
      expect(c.stories.length, c.name).toBeGreaterThan(0);
    }
  });

  it('never exposes className, style or inherited HTML attributes', () => {
    const props = Object.values(metadata.components).flatMap((c) => [...c.props, ...c.parts.flatMap((p) => p.props)]);
    const names = new Set(props.map((p) => p.name));
    for (const hidden of ['className', 'style', 'onClick', 'onMouseEnter', 'aria-label', 'tabIndex']) expect(names.has(hidden), hidden).toBe(false);
  });

  it('keeps Playground stories out', () => {
    const stories = Object.values(metadata.components).flatMap((c) => c.stories);
    expect(stories.some((s) => s.exportName === 'Playground')).toBe(false);
  });

  it('splits the talk template into stops: a cover, numbered blocks with photo, a closing', () => {
    const { stops } = metadata.templates.talk;
    expect(stops[0].component).toBe('Cover');
    expect(stops.at(-1)?.component).toBe('Closing');
    const blocks = stops.filter((s) => s.component === 'BlockTitle');
    expect(blocks.map((b) => b.block?.ordinal)).toEqual(['01', '02', '03', '04', '05']);
    expect(new Set(stops.map((s) => s.id)).size).toBe(stops.length);
    for (const s of stops) expect(s.code.split('\n').at(-1), s.id).toMatch(/^\S/); // dedented: the closing line starts at column 0
  });

  it('links every talk pattern to at least one stop', () => {
    const { patterns } = metadata.templates.talk;
    expect(patterns.length).toBeGreaterThan(15);
    for (const p of patterns) expect(p.stops.length, p.need).toBeGreaterThan(0);
  });

  it('exposes only semantic tokens', () => {
    const tokens = Object.values(metadata.tokens).flat();
    expect(tokens.length).toBeGreaterThan(100);
    expect(tokens.some((t) => t.name.startsWith('--540-'))).toBe(false);
  });
});

describe('tools', () => {
  it('lists the tools, all read-only', async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(
      [
        'get-component',
        'get-component-docs',
        'get-component-stories',
        'get-design-guide',
        'get-patterns',
        'get-rules',
        'get-skill',
        'get-template',
        'get-template-stops',
        'get-tokens',
        'list-components',
        'list-templates',
        'search-components',
        'search-images',
      ].sort(),
    );
    for (const t of tools) expect(t.annotations?.readOnlyHint, t.name).toBe(true);
  });

  it('gives the client the usage instructions from src/docs, without the note for editors, starting with the design guide', () => {
    const instructions = client.getInstructions() ?? '';
    expect(metadata.instructions.source).toBe('src/docs/instrucciones-mcp.md');
    expect(instructions).toBe(metadata.instructions.content);
    expect(instructions).not.toContain('<!--');
    expect(instructions).toMatch(/^1\. Call get-design-guide first/m);
    expect(instructions).toMatch(/^2\. Call list-templates/m);
    expect(instructions).toContain('get-rules');
  });

  it('every tool the instructions name exists', async () => {
    const { tools } = await client.listTools();
    const names = new Set(tools.map((t) => t.name));
    const named = (client.getInstructions() ?? '').match(/\b(?:get|list|search)-[a-z-]+/g) ?? [];
    for (const name of named) expect(names, name).toContain(name);
  });

  it('get-design-guide returns src/docs/diseno.md without the note for editors', async () => {
    const result = await call('get-design-guide');
    expect(result.isError).toBe(false);
    expect(result.body).toContain('Source: src/docs/diseno.md');
    expect(result.body).toContain('# Guía de diseño de 540');
    expect(result.body).not.toContain('<!--');
  });

  it('the instructions send the agent to the 540-ds skill', () => {
    expect(client.getInstructions()).toContain('skill://540-ds/SKILL.md');
  });

  it('get-skill returns SKILL.md of 540-ds by default, a supporting file with `file`, and errors on unknown ones', async () => {
    const skillMd = await call('get-skill');
    expect(skillMd.isError).toBe(false);
    expect(skillMd.body).toContain('Source: src/docs/skills/540-ds/SKILL.md');
    expect(skillMd.body).toContain('referencias/etiquetas.md');
    expect(skillMd.body).toMatch(/^---\nname: 540-ds\n/m);

    const react = await call('get-skill', { file: 'referencias/react.md' });
    expect(react.body).toContain('# Vía React');

    expect((await call('get-skill', { skill: 'nope' })).isError).toBe(true);
    expect((await call('get-skill', { file: 'nope.md' })).isError).toBe(true);
  });

  it('list-templates lists every piece type with what it is, its triggers and the tools that have data', async () => {
    const result = (await call('list-templates')).json();
    expect(result.version).toBe(metadata.version);
    expect(result.templates.map((t: { pieceType: string }) => t.pieceType)).toEqual(Object.keys(PIECE_TYPES));
    const talk = result.templates.find((t: { pieceType: string }) => t.pieceType === 'talk');
    expect(talk).toMatchObject({ name: 'Charla', status: 'stable' });
    expect(talk.description).toMatch(/charla/i);
    expect(talk.triggers).toEqual(expect.arrayContaining(['charla', 'presentación', 'slides', 'deck']));
    expect(talk.tools).toEqual(['get-rules', 'get-template', 'get-patterns', 'get-template-stops']);
  });

  it('describes a talk as usually 12 to 30 stops, fewer when a short one is asked for', async () => {
    const result = (await call('list-templates')).json();
    const talk = result.templates.find((t: { pieceType: string }) => t.pieceType === 'talk');
    expect(talk.description).toContain('de uno a seis bloques numerados con foto y cierre');
    expect(talk.description).toContain('normalmente entre 12 y 30 paradas (menos si la piden corta)');
  });

  it('takes the pieceType enum of the template tools from the same source as list-templates', async () => {
    const { tools } = await client.listTools();
    for (const name of ['get-rules', 'get-template', 'get-patterns', 'get-template-stops']) {
      const schema = tools.find((t) => t.name === name)?.inputSchema.properties?.pieceType as { enum?: string[] } | undefined;
      expect(schema?.enum, name).toEqual(Object.keys(PIECE_TYPES));
    }
  });

  it('builds the rules and the template of every piece type', () => {
    for (const pieceType of Object.keys(PIECE_TYPES)) {
      expect(metadata.rules[pieceType], pieceType).toBeDefined();
      expect(metadata.templates[pieceType]?.stops.length, pieceType).toBeGreaterThan(0);
    }
  });

  it('list-components filters by level', async () => {
    const all = (await call('list-components')).json();
    const atoms = (await call('list-components', { level: 'atom' })).json();
    expect(all.count).toBe(Object.keys(metadata.components).length);
    expect(atoms.components.every((c: { level: string }) => c.level === 'atom')).toBe(true);
    expect(atoms.components.map((c: { name: string }) => c.name)).toContain('Button');
  });

  it('get-component returns props with types, defaults and descriptions', async () => {
    const button = (await call('get-component', { component: 'button' })).json();
    const variant = button.props.find((p: { name: string }) => p.name === 'variant');
    expect(variant).toMatchObject({ type: '"primary" | "outline" | "ghost"', default: 'primary', required: false });
    expect(variant.description).toBeTruthy();
    expect(button.props.find((p: { name: string }) => p.name === 'children').type).toBe('ReactNode');
  });

  it('get-component finds parts and tag names', async () => {
    expect((await call('get-component', { component: 'GridItem' })).json()).toMatchObject({ name: 'Grid', requested: 'GridItem' });
    expect((await call('get-component', { component: 'rev-block-title' })).json().name).toBe('BlockTitle');
  });

  it('get-component suggests names when it does not find one', async () => {
    const result = await call('get-component', { component: 'Butto' });
    expect(result.isError).toBe(true);
    expect(result.body).toContain('Button');
  });

  it('get-component-docs returns the sheet in Markdown', async () => {
    const { body } = await call('get-component-docs', { component: 'Button' });
    expect(body).toMatch(/^# Button/);
    expect(body).toContain('Cuándo usarlo');
  });

  it('get-component-stories adds the code only on request', async () => {
    const plain = (await call('get-component-stories', { component: 'Button' })).json();
    const withCode = (await call('get-component-stories', { component: 'Button', includeCode: true })).json();
    expect(plain.stories[0].code).toBeUndefined();
    expect(plain.stories[0].url).toContain('https://ds.540deg.com/?path=/story/');
    expect(withCode.stories[0].code).toBeTruthy();
  });

  it('search-components finds by meaning, in Spanish too', async () => {
    const quote = (await call('search-components', { query: 'cita' })).json();
    expect(quote.results.map((r: { name: string }) => r.name)).toContain('Quote');
  });

  it('get-tokens filters by category and text', async () => {
    const text = (await call('get-tokens', { category: 'color', query: 'text-primary' })).json();
    expect(text.tokens[0]).toMatchObject({ name: '--color-text-primary', dark: { resolved: '#ffffff' } });
  });

  it('get-template gives the shell and the index of stops, without their code', async () => {
    const talk = (await call('get-template', { pieceType: 'talk' })).json();
    expect(talk.shell.code).toMatch(/^<Deck /);
    expect(talk.stops.find((s: { id: string }) => s.id === 'cifras')).toMatchObject({ block: '04 · Datos: cifras, barras y líneas', component: 'Slide' });
    expect(talk.stops[0].code).toBeUndefined();
  });

  it('get-template-stops returns code with its helpers and sample assets, and reports unknown ids', async () => {
    const result = (await call('get-template-stops', { pieceType: 'talk', stops: ['ciclo', 'portada', 'nope'] })).json();
    const [ciclo, portada] = result.stops;
    expect(ciclo.code).toMatch(/^<Slide id="ciclo">/);
    expect(ciclo.dependencies).toContain('function CycleWithPanel');
    expect(ciclo.dependencies).toContain('const PHASES');
    expect(Object.values(portada.sampleAssets)).toContain('src/assets/samples/textura-fachada-lamas.webp');
    expect(result.missing).toEqual(['nope']);
    expect((await call('get-template-stops', { pieceType: 'talk', stops: ['nope'] })).isError).toBe(true);
  });

  it('builds the image library with a photo per entry and its credit', () => {
    expect(metadata.images.length).toBeGreaterThan(40);
    for (const image of metadata.images) {
      expect(image.ref).toBe(`biblioteca:${image.id}`);
      expect(image.topics.length, image.id).toBeGreaterThan(0);
      expect(image.description, image.id).not.toBe('');
      expect(image.author, image.id).not.toBe('');
      expect(image.source, image.id).toMatch(/^https:\/\/unsplash\.com\/photos\//);
    }
  });

  it('search-images finds photos by theme, filters and skips the ones already used', async () => {
    const roads = (await call('search-images', { query: 'carreteras', kind: 'imagen' })).json();
    expect(roads.images.length).toBeGreaterThan(2);
    expect(roads.images.every((i: { id: string }) => i.id.startsWith('carretera-'))).toBe(true);
    expect(roads.images[0].ref).toMatch(/^biblioteca:/);

    const first = roads.images[0].ref;
    const again = (await call('search-images', { query: 'carreteras', kind: 'imagen', exclude: [first] })).json();
    expect(again.images.map((i: { ref: string }) => i.ref)).not.toContain(first);

    const vertical = (await call('search-images', { orientation: 'vertical', limit: 60 })).json();
    expect(vertical.images.every((i: { orientation: string }) => i.orientation === 'vertical')).toBe(true);

    const none = (await call('search-images', { query: 'submarino' })).json();
    expect(none.images).toEqual([]);
    expect(none.hint).toMatch(/No photo matched/);
  });

  it('get-patterns filters by need and points to stops', async () => {
    const result = (await call('get-patterns', { pieceType: 'talk', need: 'cita' })).json();
    expect(result.patterns).toHaveLength(2);
    expect(result.patterns[0]).toMatchObject({ piece: '`Quote`', stops: ['cita'] });
    expect(result.patterns[1].need).toContain('cara de quien la dijo');
    expect(result.patterns[1].stops).toContain('cita-foto');
  });

  it('get-rules returns the talk rules, also without pieceType', async () => {
    expect((await call('get-rules', { pieceType: 'talk' })).body).toContain('Normas para montar una charla');
    expect((await call('get-rules')).body).toContain('Normas para montar una charla');
  });

  it('serves talks only: any other piece type is refused', async () => {
    for (const tool of ['get-rules', 'get-template', 'get-patterns']) {
      const result = await call(tool, { pieceType: 'report' });
      expect(result.isError, tool).toBe(true);
    }
    const { tools } = await client.listTools();
    for (const t of tools) expect(JSON.stringify(t), t.name).not.toMatch(/report|dashboard|social/i);
  });
});

describe('skills (MCP skills extension)', () => {
  const SkillsResult = z.object({ resultType: z.string(), skills: z.array(z.any()), ttlMs: z.number(), cacheScope: z.string() }).passthrough();
  const SkillResult = z.object({ resultType: z.string(), skill: z.any(), ttlMs: z.number(), cacheScope: z.string() }).passthrough();

  it('declares the extension and the resources capability', () => {
    const capabilities = client.getServerCapabilities();
    expect(capabilities?.resources).toBeDefined();
    expect(capabilities?.extensions?.[SKILLS_EXTENSION]).toEqual({});
  });

  it('the 540-ds skill has a valid frontmatter: name equal to its folder and a description', () => {
    const skill = metadata.skills.find((s) => s.name === '540-ds');
    expect(skill?.frontmatter.name).toBe('540-ds');
    expect(skill?.description.length).toBeGreaterThan(50);
    expect(skill?.files[0].path).toBe('SKILL.md');
    expect(skill?.files.map((f) => f.path)).toEqual(expect.arrayContaining(['referencias/etiquetas.md', 'referencias/react.md']));
  });

  it('skills/list gives every skill with its SKILL.md uri, frontmatter and every file with digest and size', async () => {
    const result = await client.request({ method: 'skills/list' } as never, SkillsResult);
    expect(result.resultType).toBe('complete');
    expect(result.cacheScope).toBe('public');
    const skill = result.skills.find((s: { uri: string }) => s.uri === 'skill://540-ds/SKILL.md');
    expect(skill.frontmatter.name).toBe('540-ds');
    expect(skill.resources[0].uri).toBe('skill://540-ds/SKILL.md');
    for (const r of skill.resources) {
      expect(r.digest).toMatch(/^sha256:[0-9a-f]{64}$/);
      expect(r.size).toBeGreaterThan(0);
    }
  });

  it('skills/get gives one skill, and -32602 for an unknown uri', async () => {
    const result = await client.request({ method: 'skills/get', params: { uri: 'skill://540-ds/SKILL.md' } } as never, SkillResult);
    expect(result.skill.frontmatter.name).toBe('540-ds');
    const unknown = client.request({ method: 'skills/get', params: { uri: 'skill://nope/SKILL.md' } } as never, SkillResult);
    await expect(unknown).rejects.toBeInstanceOf(McpError);
    await expect(unknown).rejects.toMatchObject({ code: -32602 });
  });

  it('serves every file of every skill as a resource, with the size skills/list gives', async () => {
    const { resources } = await client.listResources();
    for (const skill of metadata.skills) {
      for (const file of skill.files) {
        const uri = `skill://${skill.name}/${file.path}`;
        expect(resources.map((r) => r.uri), uri).toContain(uri);
        const { contents } = await client.readResource({ uri });
        const text = 'text' in contents[0] ? contents[0].text : '';
        expect(Buffer.byteLength(text, 'utf-8'), uri).toBe(file.size);
      }
    }
    expect(resources.find((r) => r.uri === 'skill://540-ds/SKILL.md')?.mimeType).toBe('text/markdown');
  });

  it('every tool the skills name exists', async () => {
    const { tools } = await client.listTools();
    const names = new Set(tools.map((t) => t.name));
    for (const skill of metadata.skills) {
      for (const file of skill.files) {
        const named = file.content.match(/`((?:get|list|search)-[a-z-]+)`/g) ?? [];
        for (const name of named) expect(names, `${skill.name}/${file.path}: ${name}`).toContain(name.slice(1, -1));
      }
    }
  });
});
