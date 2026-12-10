/**
 * The mouse wheel (and the trackpad, which sends the same events) as one more way to say
 * "forward" or "back" in a talk. Pure helpers: no React, so the Deck and Steps islands share them.
 */

/** Two wheel events further apart than this belong to different gestures (ms). */
const GAP = 200;
/** After a gesture moves the talk, a new gesture waits this long: the scroll is still animating (ms). */
const LOCK = 500;
/** How far a gesture has to travel before it counts (px). */
const THRESHOLD = 40;
const LINE = 16;

/**
 * The event the Deck dispatches on `document` for every wheel gesture when `wheel="stops"`.
 * It is cancelable: a Steps block on screen takes the gesture (lights a step) by calling
 * `preventDefault()`, and then the Deck does not change stop. It travels through the DOM,
 * so the Deck and Steps islands of the HTML path talk to each other without sharing a tree.
 */
export const DECK_STEP_EVENT = 'ds540:deck-step';
export type DeckStepDetail = { direction: 1 | -1 };

/** The vertical distance of a wheel event in pixels, whatever its deltaMode. */
export function wheelDelta(e: Pick<WheelEvent, 'deltaY' | 'deltaMode'>, pageHeight: number): number {
  if (e.deltaMode === 1) return e.deltaY * LINE;
  if (e.deltaMode === 2) return e.deltaY * pageHeight;
  return e.deltaY;
}

/**
 * Groups wheel events into gestures and says, per event, whether it completes a step:
 * 1 (forward), -1 (back) or 0 (nothing yet, or this gesture already moved). A fast spin or
 * the inertia of a trackpad is one run of close events, so it moves once.
 */
export function createWheelGesture() {
  let last = -Infinity;
  let travelled = 0;
  let spent = false;
  let lockedUntil = -Infinity;
  return (delta: number, now: number): 1 | -1 | 0 => {
    if (now - last >= GAP) {
      travelled = 0;
      spent = now < lockedUntil;
    }
    last = now;
    if (spent) return 0;
    travelled += delta;
    if (Math.abs(travelled) < THRESHOLD) return 0;
    spent = true;
    lockedUntil = now + LOCK;
    return travelled > 0 ? 1 : -1;
  };
}

const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll' || overflow === 'overlay';

/**
 * Whether the wheel belongs to what is under the pointer and not to the talk: a field, a dialog,
 * or a box with its own scroll (a Carousel, a code block, a Sheet that overflows).
 */
export function ownsWheel(target: EventTarget | null): boolean {
  let el = target && (target as Node).nodeType === 1 ? (target as HTMLElement) : null;
  for (; el && el !== el.ownerDocument.body; el = el.parentElement) {
    if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT|DIALOG)$/.test(el.tagName)) return true;
    const style = getComputedStyle(el);
    if (scrolls(style.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
    if (scrolls(style.overflowX) && el.scrollWidth > el.clientWidth + 1) return true;
  }
  return false;
}
