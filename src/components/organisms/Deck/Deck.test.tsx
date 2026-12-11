import { JSDOM } from 'jsdom';
import { act } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Deck } from './Deck';
import type { DeckProps } from './types';

const KEY = '540:tema';
const FOOTER = { tagline: 'Lema', networks: [], copyright: '© 540' };

const installed: string[] = [];

function install(key: string, value: unknown) {
  Object.defineProperty(globalThis, key, { configurable: true, writable: true, value });
  installed.push(key);
}

function installBrowser(html: string, saved?: string) {
  const dom = new JSDOM(`<!doctype html><html><body><div id="root">${html}</div></body></html>`, { pretendToBeVisual: true, url: 'http://localhost/' });
  const win = dom.window as unknown as Record<string, unknown>;
  class NoopObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  win.IntersectionObserver ??= NoopObserver;
  win.ResizeObserver ??= NoopObserver;
  win.matchMedia = (media: string) => ({ matches: false, media, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false });
  for (const key of Object.getOwnPropertyNames(win)) {
    if (key in globalThis || key.startsWith('_')) continue;
    install(key, win[key]);
  }
  for (const key of ['window', 'self', 'document', 'navigator', 'localStorage']) install(key, win[key === 'self' ? 'window' : key]);
  if (saved) dom.window.localStorage.setItem(KEY, saved);
  return dom.window.document.getElementById('root')!;
}

afterEach(() => {
  for (const key of installed.splice(0)) delete (globalThis as Record<string, unknown>)[key];
  vi.restoreAllMocks();
});

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const deck = (props: Partial<DeckProps> = {}) => (
  <Deck items={[]} footer={FOOTER} {...props}>
    <section id="portada">Portada</section>
  </Deck>
);

async function hydrate(props: Partial<DeckProps>, saved?: string) {
  const html = renderToString(deck(props));
  const container = installBrowser(html, saved);
  const { hydrateRoot } = await import('react-dom/client');
  const errors: string[] = [];
  vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => errors.push(args.map(String).join(' ')));
  await act(async () => {
    hydrateRoot(container, deck(props), { onRecoverableError: (error) => errors.push(String(error)) });
  });
  const root = container.querySelector<HTMLElement>('[data-deck]')!;
  const toggles = [...container.querySelectorAll<HTMLButtonElement>('button[aria-pressed]')];
  return { root, toggles, errors };
}

describe('Deck theme', () => {
  it('does not touch localStorage while rendering', () => {
    const getItem = vi.fn(() => 'claro');
    install('localStorage', { getItem, setItem: vi.fn() });
    const html = renderToString(deck());
    expect(getItem).not.toHaveBeenCalled();
    expect(html).toContain('data-theme="dark"');
  });

  it('applies the saved theme after hydrating, and the toggle follows it', async () => {
    const { root, toggles, errors } = await hydrate({}, 'claro');
    expect(errors.filter((e) => /hydrat|didn't match/i.test(e))).toEqual([]);
    expect(root.dataset.theme).toBe('light');
    expect(toggles.length).toBeGreaterThan(0);
    for (const toggle of toggles) expect(toggle.getAttribute('aria-pressed')).toBe('false');

    await act(async () => toggles[0].click());
    expect(root.dataset.theme).toBe('dark');
    expect(localStorage.getItem(KEY)).toBe('oscuro');
  });

  it('keeps defaultTheme without a storageKey', async () => {
    const { root } = await hydrate({ storageKey: '', defaultTheme: 'light' }, 'oscuro');
    expect(root.dataset.theme).toBe('light');
  });

  it('keeps defaultTheme when storage is unavailable', async () => {
    const html = renderToString(deck({ defaultTheme: 'light' }));
    const container = installBrowser(html);
    install('localStorage', {
      getItem: () => {
        throw new Error('storage unavailable');
      },
    });
    const { hydrateRoot } = await import('react-dom/client');
    await act(async () => {
      hydrateRoot(container, deck({ defaultTheme: 'light' }));
    });
    expect(container.querySelector<HTMLElement>('[data-deck]')!.dataset.theme).toBe('light');
  });
});
