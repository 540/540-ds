import { describe, expect, it } from 'vitest';
// @ts-expect-error the renderer core is plain JavaScript with no declaration file
import { TagError, prepareTalk } from '../../scripts/render/core.mjs';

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

describe('render limits', () => {
  it('rejects a second title after an empty first one', () => {
    expect(problems('<title></title><title>Dos</title><rev-text>Hola.</rev-text>')).toContain('only one <title>');
  });
});
