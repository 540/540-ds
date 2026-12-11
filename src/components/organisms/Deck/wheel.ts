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
/**
 * Inside a run of close events, a new push: the mean of the last WINDOW events is RISE times the
 * mean of the WINDOW before them (+ JITTER px), the run had already faded below FADED of its
 * earlier peak, and the newest event is at least MIN_PUSH px. Means, not single events: the
 * inertia of a trackpad shrinks with noise and now and then one event comes doubled (two frames
 * in one), which a single-event comparison takes for a new swipe. Calibrated against a recording
 * of a real macOS trackpad (see wheel.test.tsx).
 */
const WINDOW = 5;
const RISE = 2;
const JITTER = 2;
const FADED = 0.5;
const MIN_PUSH = 8;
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
 *
 * The inertia of a trackpad (and of many mice on macOS) keeps sending events for a second or
 * two, always smaller, so the next gesture often starts before they stop: there is no pause
 * between the two. A new gesture is therefore a pause, a change of direction, or events that
 * grow again in the middle of that decaying tail. The lock only makes the wheel wait while the
 * scroll animates; it never swallows the gesture that comes after it.
 */
export function createWheelGesture() {
  let last = -Infinity;
  let lastSign = 0;
  /** The sizes of the last 2 × WINDOW − 1 events of the run, oldest first. */
  let sizes: number[] = [];
  /** The largest event of the run that already left `sizes`. */
  let earlierPeak = 0;
  let travelled = 0;
  let spent = false;
  let lockedUntil = -Infinity;
  const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;
  return (delta: number, now: number): 1 | -1 | 0 => {
    const size = Math.abs(delta);
    const sign = Math.sign(delta);
    let fresh = now - last >= GAP || (sign !== 0 && lastSign !== 0 && sign !== lastSign);
    let carried = 0;
    if (!fresh && sizes.length === 2 * WINDOW - 1) {
      const before = sizes.slice(0, WINDOW);
      const latest = [...sizes.slice(WINDOW), size];
      // A run that speeds up (a fast spin with acceleration) never starts a new gesture: only one already fading out
      const faded = mean(before) < earlierPeak * FADED;
      if (faded && size >= MIN_PUSH && mean(latest) > mean(before) * RISE + JITTER) {
        fresh = true;
        // The new swipe began a few events ago: they count toward it
        carried = sign * (mean(latest) * WINDOW - size);
      }
    }
    if (fresh) {
      travelled = carried;
      spent = false;
      sizes = [];
      earlierPeak = 0;
    }
    last = now;
    sizes.push(size);
    if (sizes.length > 2 * WINDOW - 1) earlierPeak = Math.max(earlierPeak, sizes.shift() ?? 0);
    if (sign !== 0) lastSign = sign;
    // Still animating the last move: the new gesture is noted, but does not count yet
    if (spent || now < lockedUntil) return 0;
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
 * or a box that can still scroll vertically in the gesture's direction (a code block, a Sheet that
 * overflows). A box that only scrolls sideways (a Carousel) or that is already at that end does not
 * take a vertical gesture: the browser would chain it to the page as free scroll.
 */
export function ownsWheel(target: EventTarget | null, deltaY: number): boolean {
  let el = target && (target as Node).nodeType === 1 ? (target as HTMLElement) : null;
  for (; el && el !== el.ownerDocument.body; el = el.parentElement) {
    if (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT|DIALOG)$/.test(el.tagName)) return true;
    if (!scrolls(getComputedStyle(el).overflowY) || el.scrollHeight <= el.clientHeight + 1) continue;
    if (deltaY < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
  }
  return false;
}
