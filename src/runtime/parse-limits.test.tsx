import { describe, expect, it } from 'vitest';
// @ts-expect-error the parser is plain JavaScript with no declaration file
import { TagError, parse } from '../../scripts/render/parse.mjs';

describe('parse limits', () => {
  it('rejects a character reference to a surrogate code point', () => {
    expect(() => parse('<rev-text>a&#xD800;b</rev-text>', 'test')).toThrow(TagError);
    expect(() => parse('<rev-text>a&#57343;b</rev-text>', 'test')).toThrow(/invalid character reference &#57343;/);
  });

  it('still reads the characters on either side of the surrogates', () => {
    expect(parse('<rev-text>&#xD7FF;&#xE000;&#x10FFFF;</rev-text>', 'test')[0].children[0].value).toBe('퟿\u{10FFFF}');
  });
});
