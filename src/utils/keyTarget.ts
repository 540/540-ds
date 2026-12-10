const FIELD = [
  'input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="image"])',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="combobox"]',
  '[role="listbox"]',
  '[role="option"]',
  '[role="slider"]',
  '[role="spinbutton"]',
  '[role="radio"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="menuitemcheckbox"]',
  '[role="menuitemradio"]',
].join(', ');

const CONTROL = [
  'button',
  'a[href]',
  'area[href]',
  'summary',
  'input',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="switch"]',
].join(', ');

/** What a keyboard event lands on, for the talk's own keys. */
export type KeyTarget = 'field' | 'control' | null;

/**
 * Whether the target of a keyboard event is an interactive control, and which kind:
 * - `field`: something that uses the arrows and Space itself (a text field, a select, a slider,
 *   a radio group, tabs, a menu): the talk leaves every key to it;
 * - `control`: something Space presses (a button, a link, a summary, a checkbox): the talk leaves
 *   Space to it but keeps the arrows, page keys, Home and End, which do nothing there;
 * - `null`: anything else (the page, a stop), where the talk takes every key.
 */
export function keyTarget(target: EventTarget | null): KeyTarget {
  const el = target as HTMLElement | null;
  if (!el || typeof el.closest !== 'function') return null;
  if (el.isContentEditable || el.closest(FIELD)) return 'field';
  if (el.closest(CONTROL)) return 'control';
  return null;
}
