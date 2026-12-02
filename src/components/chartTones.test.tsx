import { describe, expect, it } from 'vitest';
import { CHART_TONES, defaultTone } from '../charts/tones';

describe('chart tone vocabulary', () => {
  it('CHART_TONES is ink, context and accent', () => {
    expect([...CHART_TONES]).toEqual(['ink', 'context', 'accent']);
  });

  it('defaultTone gives ink to the first series and context to every other', () => {
    expect(defaultTone(0)).toBe('ink');
    expect(defaultTone(1)).toBe('context');
    expect(defaultTone(2)).toBe('context');
    expect(defaultTone(7)).toBe('context');
  });
});
