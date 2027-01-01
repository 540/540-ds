import { describe, expect, it } from 'vitest';
import { PIECE_TYPE_IDS, PIECE_TYPES } from './piece-types.js';

describe('PIECE_TYPES', () => {
  it('declares the talk as the only piece type, with its rules file and template folder', () => {
    expect(PIECE_TYPE_IDS).toEqual(['talk']);
    expect(PIECE_TYPE_IDS).toEqual(Object.keys(PIECE_TYPES));
    expect(PIECE_TYPES.talk).toMatchObject({
      name: 'Charla',
      status: 'stable',
      rulesFile: 'normas-charlas.md',
      templateDir: 'TalkTemplate',
      triggers: ['charla', 'presentación', 'slides', 'diapositivas', 'deck', 'ponencia', 'talk', 'presentation'],
    });
    expect(PIECE_TYPES.talk.description).toMatch(/^Una charla de 540 para proyectar/);
  });
});
