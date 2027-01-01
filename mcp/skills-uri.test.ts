import { createHash } from 'node:crypto';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { z } from 'zod';
import { describe, expect, it } from 'vitest';
import { buildMetadata } from '../scripts/build-mcp-metadata.js';
import { createServer } from './server.js';
import type { Metadata, SkillFile } from './types.js';

const base = buildMetadata();

function fileAt(path: string, content: string): SkillFile {
  const bytes = Buffer.from(content, 'utf-8');
  return { path, mimeType: 'text/markdown', content, digest: `sha256:${createHash('sha256').update(bytes).digest('hex')}`, size: bytes.length };
}

async function connectWith(path: string, content: string): Promise<Client> {
  const skill = base.skills[0];
  const metadata: Metadata = { ...base, skills: [{ ...skill, files: [...skill.files, fileAt(path, content)] }] };
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await createServer(metadata).connect(serverTransport);
  const client = new Client({ name: 'test', version: '0.0.0' });
  await client.connect(clientTransport);
  return client;
}

const SkillsResult = z.object({ skills: z.array(z.object({ resources: z.array(z.object({ uri: z.string() })) }).passthrough()) }).passthrough();

describe('skill files with characters a URL encodes', () => {
  it('a listed resource whose path has non-ASCII characters can be read', async () => {
    const client = await connectWith('referencias/diseño.md', '# Diseño');
    const { resources } = await client.listResources();
    const listed = resources.find((r) => r.uri.includes('dise'));
    expect(listed).toBeDefined();
    const read = await client.readResource({ uri: listed!.uri });
    expect(read.contents[0]).toMatchObject({ text: '# Diseño' });
  });

  it('the uri skills/list gives for a file whose path has a space can be read', async () => {
    const client = await connectWith('guia rapida.md', '# Guía');
    const result = await client.request({ method: 'skills/list' } as never, SkillsResult);
    const uri = result.skills[0].resources.map((r) => r.uri).find((u) => u.includes('guia'));
    expect(uri).toBeDefined();
    const read = await client.readResource({ uri: uri! });
    expect(read.contents[0]).toMatchObject({ text: '# Guía' });
  });
});
