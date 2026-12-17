import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TalkTemplate } from '../templates/TalkTemplate';

describe('TalkTemplate', () => {
  it('renders a Deck in dark unless another theme is given', () => {
    expect(renderToString(<TalkTemplate />)).toMatch(/data-theme="dark" data-deck=""/);
    expect(renderToString(<TalkTemplate defaultTheme="light" />)).toMatch(/data-theme="light" data-deck=""/);
  });

  it('indexes its five numbered blocks, in order', () => {
    const html = renderToString(<TalkTemplate />);
    const ids = ['contar', 'comparar', 'procesos', 'datos', 'pantallas'];
    for (const id of ids) {
      expect(html).toContain(`href="#${id}"`);
      expect(html).toContain(`id="${id}"`);
    }
    const positions = ids.map((id) => html.indexOf(`id="${id}"`));
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  });

  it('closes with the footer tagline, networks and copyright', () => {
    const html = renderToString(<TalkTemplate />);
    expect(html).toContain('Una línea que resume de qué iba la charla.');
    for (const label of ['LinkedIn de 540', 'X de 540', 'Instagram de 540']) expect(html).toContain(`aria-label="${label}"`);
    expect(html).toContain('© 2026 540');
  });

  it('zooms into the timeline from a stop of its own, right after it', () => {
    const html = renderToString(<TalkTemplate />);
    const timeline = html.indexOf('id="recorrido"');
    const zoom = html.indexOf('id="zoom"');
    const next = html.indexOf('id="tramo"');
    expect(timeline).toBeGreaterThan(-1);
    expect(zoom).toBeGreaterThan(timeline);
    expect(next).toBeGreaterThan(zoom);
    expect(html.slice(timeline, zoom)).not.toContain('El detalle ampliado');
    expect(html.slice(zoom, next)).toContain('El detalle ampliado');
  });

  it('gives every stop of the data block the source of its figures', () => {
    const html = renderToString(<TalkTemplate />);
    const block = html.slice(html.indexOf('id="datos"'), html.indexOf('id="pantallas"'));
    const stops = ['cifras', 'barras', 'tabla', 'linea', 'lineas', 'series-apiladas', 'antes-despues', 'embudo', 'anillos', 'gofre', 'mapa-calor', 'dispersion'];
    const positions = stops.map((id) => block.indexOf(`id="${id}"`));
    expect(positions.every((p) => p > -1)).toBe(true);
    stops.forEach((id, i) => {
      const stop = block.slice(positions[i], positions[i + 1] ?? block.length);
      expect(stop, id).toContain('Qué se midió, cuándo y cómo');
    });
  });
});
