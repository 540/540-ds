// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveThemeToggle } from './atoms/ThemeToggle/LiveThemeToggle';
import { Carousel } from './molecules/Carousel/Carousel';
import { Dialog } from './molecules/Dialog/Dialog';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const button = (name: string) => [...host.querySelectorAll('button')].find((b) => b.textContent?.includes(name))!;
const currentDot = () => host.querySelector('[aria-current="true"], [aria-selected="true"]')?.getAttribute('aria-label');

describe('page building blocks in the browser', () => {
  it('Dialog opens as a modal and closes with open, and calls onClose on its button, Escape and the veil', () => {
    const showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    });
    const close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    });
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = close;
    const onClose = vi.fn();

    act(() => root.render(<Dialog open={true} onClose={onClose} title="T">C</Dialog>));
    expect(showModal).toHaveBeenCalledTimes(1);
    const dialog = host.querySelector('dialog')!;

    act(() => button('Cerrar').click());
    expect(onClose).toHaveBeenCalledTimes(1);

    const cancel = new Event('cancel', { cancelable: true });
    act(() => {
      dialog.dispatchEvent(cancel);
    });
    expect(cancel.defaultPrevented).toBe(true);
    expect(onClose).toHaveBeenCalledTimes(2);

    act(() => dialog.dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(onClose).toHaveBeenCalledTimes(3);
    act(() => (dialog.firstElementChild as HTMLElement).dispatchEvent(new MouseEvent('click', { bubbles: true })));
    expect(onClose).toHaveBeenCalledTimes(3);

    act(() => root.render(<Dialog open={false} onClose={onClose} title="T">C</Dialog>));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('Carousel arrows go to the previous and next page, wrapping around', () => {
    Element.prototype.scrollTo = vi.fn();
    act(() => root.render(<Carousel label="L" controls="row" items={[<p key="a">A</p>, <p key="b">B</p>, <p key="c">C</p>]} />));
    expect(currentDot()).toContain('1');
    act(() => button('Anterior').click());
    expect(currentDot()).toContain('3');
    act(() => button('Siguiente').click());
    expect(currentDot()).toContain('1');
    act(() => button('Siguiente').click());
    expect(currentDot()).toContain('2');
  });

  it('Carousel advances by itself only with autoplay, two items and no reduced motion, and pauses on hover', () => {
    Element.prototype.scrollTo = vi.fn();
    let reduced = false;
    window.matchMedia = vi.fn(() => ({ matches: reduced }) as MediaQueryList);
    vi.useFakeTimers();
    const items = [<p key="a">A</p>, <p key="b">B</p>];

    act(() => root.render(<Carousel label="L" items={items} />));
    act(() => vi.advanceTimersByTime(5000));
    expect(currentDot()).toContain('1');

    act(() => root.render(<Carousel label="L" items={items} autoplay={1000} />));
    act(() => vi.advanceTimersByTime(1000));
    expect(currentDot()).toContain('2');

    act(() => host.querySelector('section')!.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })));
    act(() => vi.advanceTimersByTime(3000));
    expect(currentDot()).toContain('2');
    act(() => host.querySelector('section')!.dispatchEvent(new MouseEvent('mouseout', { bubbles: true })));
    act(() => vi.advanceTimersByTime(1000));
    expect(currentDot()).toContain('1');

    const scrollTo = vi.fn();
    Element.prototype.scrollTo = scrollTo;
    act(() => root.render(<Carousel label="L" items={[<p key="a">A</p>]} autoplay={1000} />));
    act(() => vi.advanceTimersByTime(3000));
    expect(scrollTo).not.toHaveBeenCalled();

    act(() => root.unmount());
    root = createRoot(host);
    reduced = true;
    act(() => root.render(<Carousel label="L" items={items} autoplay={1000} />));
    act(() => vi.advanceTimersByTime(3000));
    expect(currentDot()).toContain('1');
  });

  it('LiveThemeToggle follows and sets data-theme on the document element', async () => {
    document.documentElement.dataset.theme = 'dark';
    act(() => root.render(<LiveThemeToggle />));
    const toggle = host.querySelector('button')!;
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    act(() => toggle.click());
    expect(document.documentElement.dataset.theme).toBe('light');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    act(() => toggle.click());
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
