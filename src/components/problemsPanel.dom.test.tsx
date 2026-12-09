// @vitest-environment jsdom
// @ts-expect-error: plain ESM module of the browser runtime, with no types
import { showProblems } from '../../scripts/runtime/panel.mjs';
import { afterEach, describe, expect, it, vi } from 'vitest';

const panelOf = () => {
  const host = document.querySelector('ds-problems');
  if (!host?.shadowRoot) throw new Error('no panel');
  return { host, root: host.shadowRoot };
};
const buttons = (root: ShadowRoot) => [...root.querySelectorAll('button')];

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

describe('runtime problems panel', () => {
  it('shows an error panel in an open shadow root and logs its text as an error', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    showProblems({ title: 'T', summary: 'S', problems: ['one', 'two'], hint: 'H' });
    const { root } = panelOf();
    const panel = root.querySelector('section')!;
    expect(panel.getAttribute('class')).toBe('panel');
    expect(panel.getAttribute('data-tone')).toBe('error');
    expect(panel.getAttribute('role')).toBe('alert');
    expect(root.querySelector('h1')!.textContent).toBe('T');
    expect([...root.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['one', 'two']);
    expect([...root.querySelectorAll('section > p')].map((p) => p.textContent)).toEqual(['S', 'H']);
    expect(buttons(root).map((b) => b.textContent)).toEqual(['Copiar']);
    expect(root.querySelector('style')).not.toBeNull();
    expect(error).toHaveBeenCalledWith('T\nS\n- one\n- two\nH');
  });

  it('a warning panel is a status with a Cerrar button that removes it, and logs a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    showProblems({ title: 'W', problems: ['p'], tone: 'warning' });
    const { host, root } = panelOf();
    expect(root.querySelector('section')!.getAttribute('role')).toBe('status');
    expect(root.querySelectorAll('section > p')).toHaveLength(0);
    expect(warn).toHaveBeenCalledWith('W\n- p');
    const close = buttons(root).find((b) => b.textContent === 'Cerrar')!;
    expect(close.getAttribute('aria-label')).toBe('Cerrar');
    close.click();
    expect(host.isConnected).toBe(false);
  });

  it('Copiar copies the text, or selects the panel when the clipboard refuses', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    showProblems({ title: 'T', problems: ['a'] });
    let copy = buttons(panelOf().root)[0];
    copy.click();
    await vi.waitFor(() => expect(copy.textContent).toBe('Copiado'));
    expect(writeText).toHaveBeenCalledWith('T\n- a');

    document.body.innerHTML = '';
    writeText.mockRejectedValue(new Error('blocked'));
    showProblems({ title: 'T', problems: ['a'] });
    copy = buttons(panelOf().root)[0];
    copy.click();
    await vi.waitFor(() => expect(copy.textContent).toBe('Seleccionado'));
  });
});
