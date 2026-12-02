import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LOGO_PATHS, LOGO_VIEWBOX } from './atoms/Logo/paths';
import { SOCIAL_PATHS, SOCIAL_VIEWBOX } from './atoms/SocialIcon/paths';
import { LiveThemeToggle } from './atoms/ThemeToggle/LiveThemeToggle';
import { ThemeToggle } from './atoms/ThemeToggle/ThemeToggle';
import { Carousel } from './molecules/Carousel/Carousel';
import { Dialog } from './molecules/Dialog/Dialog';
import { Footer } from './molecules/Footer/Footer';
import { Section } from './molecules/Section/Section';

describe('page building blocks', () => {
  it('Section wraps its children in a <section> holding one column', () => {
    const html = renderToString(
      <Section id="s1">
        <span>hola</span>
      </Section>,
    );
    expect(html).toMatch(/^<section [^>]*id="s1"/);
    expect(html).toMatch(/<section [^>]*><div [^>]*><span>hola<\/span><\/div><\/section>$/);
  });

  it('Footer has no top part when given no tagline, groups or networks, and always a closing line', () => {
    const bare = renderToString(<Footer copyright="© 540" />);
    expect(bare).toMatch(/^<footer/);
    expect(bare).not.toContain('<a');
    expect(bare).toContain('© 540');

    const full = renderToString(
      <Footer
        copyright="© 540"
        tagline="Lema"
        groups={[{ title: 'Grupo', items: [{ label: 'Uno', href: '/uno' }] }]}
        networks={[{ network: 'linkedin', href: 'https://example.com', label: 'LinkedIn' }]}
        legal={[{ label: 'Aviso', href: '/aviso' }]}
      />,
    );
    expect(full).toContain('href="#inicio"');
    expect(full).toContain('aria-label="Ir al inicio"');
    expect(full).toContain('Síguenos');
    expect(full).toContain('href="/uno"');
    expect(full).toContain('aria-label="LinkedIn"');
    expect(full).toContain('href="/aviso"');
  });

  it('Dialog renders a closed <dialog> labelled by its title, with a close button', () => {
    const html = renderToString(
      <Dialog open={false} onClose={() => {}} title="Título">
        Cuerpo
      </Dialog>,
    );
    expect(html).toMatch(/^<dialog [^>]*aria-labelledby="dialog-title"/);
    expect(html).not.toMatch(/^<dialog [^>]*\sopen/);
    expect(html).toMatch(/<h2 [^>]*id="dialog-title"[^>]*>Título<\/h2>/);
    expect(html).toContain('Cerrar');
    expect(html).toContain('Cuerpo');
  });

  it('Carousel renders a labelled region with one slide per item, "<itemLabel> i de n"', () => {
    const html = renderToString(<Carousel label="Casos" items={[<p key="a">A</p>, <p key="b">B</p>]} />);
    expect(html).toMatch(/^<section [^>]*role="region"[^>]*aria-roledescription="carrusel"[^>]*aria-label="Casos"/);
    expect(html).toContain('aria-label="Página 1 de 2"');
    expect(html).toContain('aria-label="Página 2 de 2"');
    expect(html).not.toContain('Anterior');

    const sides = renderToString(<Carousel label="Casos" controls="sides" items={[<p key="a">A</p>]} />);
    expect(sides).toContain('Anterior');
    expect(sides).toContain('Siguiente');
  });

  it('LiveThemeToggle renders on the server as the light-theme toggle', () => {
    expect(renderToString(<LiveThemeToggle />)).toBe(renderToString(<ThemeToggle dark={false} onToggle={() => {}} />));
  });

  it('the logo and the social icons carry their viewBox and paths', () => {
    expect(LOGO_VIEWBOX).toBe('0 0 539.15 164.04');
    expect(LOGO_PATHS.length).toBe(5);
    expect(SOCIAL_VIEWBOX).toBe('0 0 18 18');
    expect(Object.keys(SOCIAL_PATHS)).toEqual(['linkedin', 'x', 'youtube', 'instagram']);
    for (const paths of [LOGO_PATHS, ...Object.values(SOCIAL_PATHS)]) {
      expect(paths.length).toBeGreaterThan(0);
      for (const d of paths) expect(d).toMatch(/^M/);
    }
  });
});
