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

  it('says where each malformed document fails, as "<origin> <line>:<column>: "', () => {
    const cases: [string, string][] = [
      ['x\n  <!-- open', 'doc 2:3: comment never closed'],
      ['<p></ p>', 'doc 1:4: malformed closing tag'],
      ['<!doctype html>', 'doc 1:1: a tag document is a fragment; the renderer writes the page shell'],
      ['<p a="1"b="2"></p>', 'doc 1:9: attributes of <p> need spaces between them'],
      ['<p =1></p>', 'doc 1:4: malformed attribute in <p>'],
      ['<p a=1 a=2></p>', 'doc 1:8: <p> repeats the attribute a'],
      ['<p><q></q>', 'doc 1:1: <p> is never closed'],
      ['<p>a &nope; b</p>', 'doc 1:4: unknown entity &nope;'],
      ['<p t="&nope;"></p>', 'doc 1:4: unknown entity &nope;'],
    ];
    for (const [source, message] of cases) {
      expect(() => parse(source, 'doc'), source).toThrow(TagError);
      expect(() => parse(source, 'doc'), source).toThrow(new TagError(message));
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

  it('tidy keeps a lone space only between inline nodes, treating template as a block', () => {
    const text = (value: string) => ({ type: 'text', value });
    const el = (name: string) => ({ type: 'element', name, attrs: [], children: [], at: '1:1' });
    expect(tidy([el('b'), text(' '), text('x')])).toEqual([el('b'), text(' '), text('x')]);
    expect(tidy([el('template'), text(' '), el('b')])).toEqual([el('template'), el('b')]);
    expect(tidy([el('b'), text(' '), el('rev-a')])).toEqual([el('b'), el('rev-a')]);
    expect(tidy([text(' '), el('b')])).toEqual([el('b')]);
    expect(tidy([text('  a  '), el('b'), text(' b  ')])).toEqual([text('a '), el('b'), text(' b')]);
  });
});
