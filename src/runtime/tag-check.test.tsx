import { describe, expect, it } from 'vitest';
// @ts-expect-error the renderer core is plain JavaScript with no declaration file
import { TagError, prepareTalk } from '../../scripts/render/core.mjs';

// The manifest comes from JSON, as manifest.json does: a plain object with Object.prototype behind it
const manifest = JSON.parse(
  JSON.stringify({
    tags: { 'rev-text': { export: 'Text', component: 'Text', props: { children: { type: 'node', required: true } } } },
    images: [],
    svg: { classes: [] },
  }),
);

function problems(source: string): string {
  try {
    prepareTalk(source, { manifest, image: () => '', origin: 'test' });
  } catch (error) {
    if (error instanceof TagError) return (error as Error).message;
    throw error;
  }
  throw new Error('expected the document to be rejected');
}

describe('prepareTalk', () => {
  it('rejects an attribute named like a built-in object member as an unknown attribute', () => {
    const message = problems('<rev-text constructor="x" to-string>hola</rev-text>');
    expect(message).toContain('test has 2 problems');
    expect(message).toContain('<rev-text> has no attribute "constructor"');
    expect(message).toContain('<rev-text> has no attribute "to-string"');
  });
});
