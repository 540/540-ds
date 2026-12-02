import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import catalog from '../images/catalog.json';
import { Breakpoints, ColorPrimitives, ImageLibrary, MeasureTable, RadiusSamples, SemanticColors, TypeSpecimens } from '../foundations';
import { toHex } from '../foundations/useTokenValue';
import { colorPrimitives, effectTokens, radiusTokens, semanticColors, spacingTokens, textStyles } from './manifest';

const count = (html: string, needle: string) => html.split(needle).length - 1;

describe('Foundations pages', () => {
  it('toHex turns rgb()/rgba() into hex and leaves anything else as it is', () => {
    expect(toHex('rgb(255, 0, 0)')).toBe('#ff0000');
    expect(toHex('rgb(18 52 86)')).toBe('#123456');
    expect(toHex('rgba(0, 0, 0, 0.5)')).toBe('#00000080');
    expect(toHex('rgba(255, 255, 255, 1)')).toBe('#ffffff');
    expect(toHex('rgb(0 0 0 / 0.5)')).toBe('#00000080');
    expect(toHex('')).toBe('');
    expect(toHex('8px')).toBe('8px');
  });

  it('ColorPrimitives shows every group and one swatch per primitive', () => {
    const html = renderToStaticMarkup(createElement(ColorPrimitives));
    for (const group of colorPrimitives) {
      expect(html).toContain(`>${group.title}</h3>`);
      for (const item of group.items) expect(html).toContain(`var(${item.name})`);
    }
  });

  it('SemanticColors starts on the light theme and tables every alias and effect', () => {
    const html = renderToStaticMarkup(createElement(SemanticColors));
    expect(html).toContain('Tema activo: <strong>Claro</strong>');
    const items = semanticColors.flatMap((g) => g.items);
    for (const item of items) expect(html).toContain(`>${item.name}</td>`);
    expect(count(html, '<tr>')).toBe(2 + items.length + effectTokens.length);
  });

  it('Breakpoints lists the three ranges from the breakpoints', () => {
    const html = renderToStaticMarkup(createElement(Breakpoints));
    expect(html).toContain('Móvil · hasta 599');
    expect(html).toContain('Tablet · 600 – 1023');
    expect(html).toContain('Escritorio · desde 1024');
    expect(html).toContain('Se mira a 375');
    expect(html).toContain('Se mira a 768');
    expect(html).toContain('Se mira a 1440');
  });

  it('MeasureTable has one row per token and a sample column unless bar is false', () => {
    const withBar = renderToStaticMarkup(createElement(MeasureTable, { tokens: spacingTokens }));
    expect(count(withBar, '<tr>')).toBe(1 + spacingTokens.length);
    expect(withBar).toContain('<th>Muestra</th>');
    const noBar = renderToStaticMarkup(createElement(MeasureTable, { tokens: spacingTokens, bar: false }));
    expect(noBar).not.toContain('Muestra');
  });

  it('RadiusSamples and TypeSpecimens show one entry per token or text style', () => {
    const radii = renderToStaticMarkup(createElement(RadiusSamples));
    for (const t of radiusTokens) expect(radii).toContain(`border-radius:var(${t.name})`);
    const type = renderToStaticMarkup(createElement(TypeSpecimens));
    for (const s of textStyles) expect(type).toContain(`${s.tokenPrefix}-*`);
  });

  it('ImageLibrary shows only the photos of the kind asked for', () => {
    for (const kind of ['imagen', 'textura'] as const) {
      const html = renderToStaticMarkup(createElement(ImageLibrary, { kind }));
      const expected = catalog.images.filter((i) => i.kind === kind);
      expect(count(html, '<figure')).toBe(expected.length);
      for (const i of expected) expect(html).toContain(`biblioteca:${i.id}<`);
    }
  });
});
