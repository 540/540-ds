// @ts-expect-error: plain ESM module of the renderer, with no types
import { TagError, decode, parse, tidy } from '../../scripts/render/parse.mjs';
import { describe, expect, it } from 'vitest';

describe('tag document parser', () => {
  it('decodes named and numeric entities and refuses unknown ones', () => {
    expect(decode('a &amp; b &lt;&gt; &laquo;x&raquo; &#65;&#x42;&#X43;', 'here')).toBe('a & b <> «x» ABC');
    expect(() => decode('&bogus;', 'doc 1:1')).toThrow(TagError);
    expect(() => decode('&bogus;', 'doc 1:1')).toThrow('doc 1:1: unknown entity &bogus;');
  });

  it('parses elements, attributes and text into a tree with positions', () => {
    const nodes = parse('<Rev-Slide Tone="dark" open>\n  <b>Hola</b> &amp; adiós\n</rev-slide>', 'talk');
    expect(nodes).toHaveLength(1);
    const slide = nodes[0];
    expect(slide.type).toBe('element');
    expect(slide.name).toBe('rev-slide');
    expect(slide.at).toBe('talk 1:1');
    expect(slide.attrs.map((a: { name: string; value: string | null }) => [a.name, a.value])).toEqual([
      ['Tone', 'dark'],
      ['open', null],
    ]);
    expect(slide.children.map((c: { type: string; name?: string; value?: string }) => c.name ?? c.value)).toEqual(['\n  ', 'b', ' & adiós\n']);
    expect(slide.children[1].at).toBe('talk 2:3');
  });

  it('accepts single-quoted and unquoted attribute values, decoding entities in them', () => {
    const [el] = parse("<a href='x?a=1&amp;b=2' n=3></a>");
    expect(el.attrs.map((a: { value: string }) => a.value)).toEqual(['x?a=1&b=2', '3']);
  });

  it('skips comments and treats br and self-closed tags as having no children', () => {
    const nodes = parse('<!-- note --><p>a<br>b<i/>c</p>');
    expect(nodes).toHaveLength(1);
    expect(nodes[0].children.map((c: { name?: string; value?: string }) => c.name ?? c.value)).toEqual(['a', 'br', 'b', 'i', 'c']);
  });

  it('throws a TagError for each malformed document', () => {
    const cases: [string, string][] = [
      ['<!-- open', 'document 1:1: comment never closed'],
      ['<p></q>', 'document 1:4: </q> closes <p>, opened at document 1:1'],
      ['<p>', 'document 1:1: <p> is never closed'],
      ['<p a="1"', 'document 1:1: <p> never ends'],
      ['<p a="1"b="2"></p>', 'attributes of <p> need spaces between them'],
      ['<p a="1" a="2"></p>', '<p> repeats the attribute a'],
      ['<!doctype html>', 'a tag document is a fragment; the renderer writes the page shell'],
      ['<p></ >', 'malformed closing tag'],
    ];
    for (const [source, message] of cases) {
      expect(() => parse(source), source).toThrow(TagError);
      expect(() => parse(source), source).toThrow(message);
    }
  });

  it('rejects malformed documents only with a TagError naming the origin and line:column', () => {
    expect(parse('<p>a</p>', 'talk.rev')).toEqual([
      { type: 'element', name: 'p', attrs: [], children: [{ type: 'text', value: 'a' }], at: 'talk.rev 1:1' },
    ]);
    const cases: [string, string][] = [
      ['<!-- open', 'talk.rev 1:1: comment never closed'],
      ['<p>\n</ >', 'talk.rev 2:1: malformed closing tag'],
      ['<p></q>', 'talk.rev 1:4: </q> closes <p>, opened at talk.rev 1:1'],
      ['<p>', 'talk.rev 1:1: <p> is never closed'],
      ['<p a="1"', 'talk.rev 1:1: <p> never ends'],
      ['<p a="1"b="2"></p>', 'talk.rev 1:9: attributes of <p> need spaces between them'],
      ['<p a="1" a="2"></p>', 'talk.rev 1:10: <p> repeats the attribute a'],
      ['<!doctype html>', 'talk.rev 1:1: a tag document is a fragment; the renderer writes the page shell'],
    ];
    for (const [source, message] of cases) {
      let thrown: unknown;
      try {
        parse(source, 'talk.rev');
      } catch (error) {
        thrown = error;
      }
      expect(thrown, source).toBeInstanceOf(TagError);
      expect((thrown as Error).message, source).toBe(message);
    }
  });

  it('tidy collapses whitespace, trims the ends and drops spaces between block tags', () => {
    const text = (value: string) => ({ type: 'text', value });
    const el = (name: string) => ({ type: 'element', name, attrs: [], children: [], at: '1:1' });
    expect(tidy([text('  a \n\t b  ')])).toEqual([text('a b')]);
    expect(tidy([el('rev-a'), text(' \n '), el('rev-b')])).toEqual([el('rev-a'), el('rev-b')]);
    expect(tidy([el('b'), text(' '), el('i')])).toEqual([el('b'), text(' '), el('i')]);
    expect(tidy([text('   ')])).toEqual([]);
  });
});
