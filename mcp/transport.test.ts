import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { describe, expect, it } from 'vitest';
import { handleMcpRequest } from './http.js';
import { createServer } from './server.js';
import { tools } from './tools/index.js';
import type { Metadata } from './types.js';

// The server and the HTTP handler over small hand-built metadata: what they announce and the exact headers they send.

const metadata = {
  version: '1.2.3',
  instructions: { source: 'i.md', content: 'Use the tools.' },
  components: {},
  tokens: { color: [], measure: [], typography: [] },
  templates: {},
  rules: {},
  designGuide: { source: 'g.md', content: '' },
  images: [],
} as unknown as Metadata;

const URL_MCP = 'https://example.test/mcp';

describe('createServer', () => {
  it('announces 540-ds with the metadata version and instructions, and registers every tool read-only and closed-world', async () => {
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await createServer(metadata).connect(serverTransport);
    const client = new Client({ name: 'test', version: '0.0.0' });
    await client.connect(clientTransport);

    expect(client.getServerVersion()).toMatchObject({ name: '540-ds', title: '540 design system', version: '1.2.3' });
    expect(client.getInstructions()).toBe('Use the tools.');
    const listed = (await client.listTools()).tools;
    expect(listed.map((t) => t.name)).toEqual(tools.map((t) => t.name));
    for (const tool of tools) {
      const t = listed.find((l) => l.name === tool.name);
      expect(t, tool.name).toMatchObject({ title: tool.title, description: tool.description, annotations: { readOnlyHint: true, openWorldHint: false } });
    }
    const guide = await client.callTool({ name: 'get-design-guide', arguments: {} });
    expect(guide.isError).toBe(true);
    await client.close();
  });
});

describe('handleMcpRequest headers', () => {
  it('answers the preflight 204 with the full CORS headers and no body', async () => {
    const response = await handleMcpRequest(new Request(URL_MCP, { method: 'OPTIONS' }), metadata);
    expect(response.status).toBe(204);
    expect(await response.text()).toBe('');
    expect(Object.fromEntries(response.headers)).toMatchObject({
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'POST, OPTIONS',
      'access-control-allow-headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID',
      'access-control-expose-headers': 'Mcp-Session-Id, Mcp-Protocol-Version',
    });
  });

  it('refuses any method but POST and OPTIONS with a 405 JSON-RPC error, Allow and CORS headers', async () => {
    const response = await handleMcpRequest(new Request(URL_MCP, { method: 'PUT', body: 'x' }), metadata);
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('POST, OPTIONS');
    expect(response.headers.get('access-control-allow-methods')).toBe('POST, OPTIONS');
    expect(await response.json()).toEqual({
      jsonrpc: '2.0',
      error: { code: -32000, message: 'Method not allowed: this MCP server is stateless and only accepts POST.' },
      id: null,
    });
  });

  it('answers a POST with its whole JSON body and the CORS headers', async () => {
    const response = await handleMcpRequest(
      new Request(URL_MCP, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'Mcp-Protocol-Version': '2025-06-18' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 7, method: 'tools/list', params: {} }),
      }),
      metadata,
    );
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-expose-headers')).toBe('Mcp-Session-Id, Mcp-Protocol-Version');
    const body = (await response.json()) as { id: number; result: { tools: unknown[] } };
    expect(body.id).toBe(7);
    expect(body.result.tools).toHaveLength(tools.length);
  });
});
