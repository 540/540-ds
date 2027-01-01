import { describe, expect, it } from 'vitest';
import { DECK_STEP_EVENT, createWheelGesture, wheelDelta } from './wheel';

type Event = [delta: number, at: number];

/** Feeds the events to a new gesture and returns the moves it made, in order. */
function moves(events: Event[]) {
  const gesture = createWheelGesture();
  return events.map(([delta, at]) => gesture(delta, at)).filter((m) => m !== 0);
}

/** A trackpad swipe as macOS sends it: a short push that grows, then an inertia tail that only shrinks (every 16 ms). */
function swipe(start: number, { peak = 40, tail = 1500, sign = 1 } = {}): Event[] {
  const events: Event[] = [];
  let t = start;
  for (const d of [4, 12, 24, peak]) events.push([sign * d, (t += 16)]);
  for (let d = peak; t < start + tail; t += 16) events.push([sign * Math.max(1, Math.round((d *= 0.94))), t]);
  return events;
}

/**
 * Two swipes down recorded on a real macOS trackpad (Chrome), as [ms since the swipe began, deltaY].
 * The second has a doubled event in its tail (…-8, -8, -16, -7…): two frames in one. The rule
 * before this one took it for a new swipe and moved twice.
 */
const RECORDED_FIRST: [number, number][] = [
  [0, -1], [9, -3], [20, -5], [28, -10], [37, -16], [45, -23], [59, -38], [67, -57], [76, -52],
  [85, -71], [92, -75], [101, -73], [109, -72], [117, -70], [125, -68], [134, -65], [142, -62],
  [150, -61], [159, -59], [167, -59], [176, -56], [184, -57], [192, -55], [201, -53], [209, -53],
  [217, -50], [226, -50], [234, -49], [243, -49], [251, -46], [259, -46], [268, -45], [275, -45],
  [284, -41], [293, -41], [300, -40], [310, -40], [318, -36], [326, -36], [334, -36], [342, -34],
  [350, -32], [359, -32], [368, -30], [375, -30], [385, -28], [392, -27], [401, -27], [409, -26],
  [417, -25], [426, -24], [434, -23], [442, -22], [451, -21], [459, -21], [467, -19], [475, -19],
  [483, -19], [492, -17], [500, -17], [509, -15], [516, -15], [525, -15], [534, -15], [542, -13],
  [551, -13], [559, -12], [566, -11], [576, -11], [584, -11], [592, -10], [600, -10], [609, -9],
  [617, -9], [626, -8], [634, -8], [642, -8], [651, -8], [659, -7], [667, -7], [675, -7], [684, -7],
  [692, -6], [701, -6], [709, -5], [717, -5], [726, -5], [734, -5], [742, -5], [751, -4], [759, -4],
  [767, -4], [775, -4], [784, -4], [792, -4], [800, -3], [809, -3], [817, -3], [825, -3], [834, -3],
  [842, -3], [850, -3], [859, -3], [867, -3], [875, -3], [883, -3], [892, -3], [901, -2], [909, -2],
  [917, -2], [925, -2], [934, -2], [942, -2], [950, -2], [959, -2], [968, -2], [975, -2], [983, -2],
  [992, -1], [1001, -2], [1032, -4], [1050, -2], [1062, -2], [1084, -1], [1101, -1], [1111, -1],
  [1134, -1], [1159, -1], [1184, -1], [1213, -1], [1246, -1], [1313, -1],
];
const RECORDED_SECOND: [number, number][] = [
  [0, -1], [1, -1], [10, -3], [18, -5], [27, -5], [35, -7], [44, -10], [51, -11], [68, -12],
  [77, -13], [85, -12], [94, -13], [101, -14], [110, -14], [119, -11], [127, -14], [135, -17],
  [144, -10], [151, -11], [160, -13], [168, -14], [177, -15], [185, -19], [194, -25], [202, -29],
  [210, -30], [219, -32], [227, -31], [234, -30], [244, -33], [252, -34], [260, -31], [269, -30],
  [277, -30], [285, -28], [294, -27], [302, -27], [310, -26], [319, -25], [327, -24], [335, -23],
  [344, -21], [352, -21], [360, -21], [369, -19], [377, -19], [385, -18], [393, -17], [402, -17],
  [410, -15], [419, -15], [426, -15], [435, -13], [444, -13], [451, -13], [460, -13], [468, -11],
  [477, -11], [484, -11], [493, -11], [502, -10], [510, -10], [518, -9], [527, -9], [535, -8],
  [544, -8], [551, -16], [560, -7], [568, -7], [576, -7], [585, -6], [594, -6], [602, -5], [610, -5],
  [618, -5], [626, -5], [635, -5], [643, -4], [652, -4], [660, -4], [669, -4], [677, -4], [685, -4],
  [693, -3], [701, -3], [710, -3], [719, -3], [726, -3], [735, -3], [743, -3], [752, -3], [760, -3],
  [768, -3], [777, -3], [785, -2], [793, -2], [801, -2], [810, -2], [818, -2], [827, -2], [835, -2],
  [844, -2], [852, -2], [860, -2], [868, -2], [877, -1], [894, -3], [909, -2], [927, -2], [944, -2],
  [959, -2], [976, -1], [993, -1], [1010, -1], [1026, -1], [1043, -1], [1059, -1], [1094, -1],
  [1126, -1], [1158, -1], [1226, -1],
];

/** A recorded swipe as events, starting at `start` ms. */
const replay = (recorded: [number, number][], start = 0): Event[] =>
  recorded.map(([at, delta]) => [delta, start + at]);

describe('createWheelGesture', () => {
  it('moves once for one mouse notch', () => {
    expect(moves([[100, 0]])).toEqual([1]);
  });

  it('moves once for a fast spin of close notches', () => {
    expect(moves(Array.from({ length: 30 }, (_, i): Event => [100, i * 20]))).toEqual([1]);
  });

  it('moves once for a fast spin that accelerates, as Chrome on macOS sends it', () => {
    const deltas = [4, 4, 8, 12, 20, 32, 48, 72, 100, ...Array<number>(11).fill(120)];
    expect(moves(deltas.map((d, i): Event => [d, i * 40]))).toEqual([1]);
  });

  it('moves once for a swipe with a long inertia tail', () => {
    expect(moves(swipe(0))).toEqual([1]);
  });

  it('moves once for an inertia tail with ±30 % noise', () => {
    // A fixed seed (mulberry32), so the noise is the same on every run
    let seed = 540;
    const random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let run = 0; run < 200; run++) {
      const events = swipe(0).map(([d, t]): Event => [Math.max(1, Math.round(d * (0.7 + 0.6 * random()))), t]);
      expect(moves(events)).toEqual([1]);
    }
  });

  it('takes a second swipe that starts while the first tail is still going', () => {
    const first = swipe(0, { tail: 2000 });
    const second = swipe(800);
    const events = [...first.filter(([, t]) => t < 800), ...second];
    expect(moves(events)).toEqual([1, 1]);
  });

  it('takes a swipe back in the middle of a tail', () => {
    const events = [...swipe(0).filter(([, t]) => t < 700), ...swipe(700, { sign: -1 })];
    expect(moves(events)).toEqual([1, -1]);
  });

  it('takes the next notch after a pause, once the lock is over', () => {
    expect(
      moves([
        [100, 0],
        [100, 700],
      ]),
    ).toEqual([1, 1]);
  });

  it('waits for the lock: a notch while the scroll animates does not move', () => {
    expect(
      moves([
        [100, 0],
        [100, 300],
      ]),
    ).toEqual([1]);
  });

  it('does not lose a swipe that starts during the lock', () => {
    const events = [...swipe(0).filter(([, t]) => t < 350), ...swipe(350)];
    expect(moves(events)).toEqual([1, 1]);
  });

  it('moves once for each swipe recorded on a real trackpad', () => {
    expect(moves(replay(RECORDED_FIRST))).toEqual([-1]);
    expect(moves(replay(RECORDED_SECOND))).toEqual([-1]);
  });

  it('takes the recorded second swipe when it starts inside the tail of the first', () => {
    for (const at of [400, 600, 800, 1000]) {
      const events = [...replay(RECORDED_FIRST).filter(([, t]) => t < at), ...replay(RECORDED_SECOND, at)];
      expect(moves(events)).toEqual([-1, -1]);
    }
  });

  it('moves once for an inertia tail where some events come doubled', () => {
    const events = swipe(0, { tail: 2000 }).map(([delta, at], i): Event => [i > 4 && i % 7 === 0 ? delta * 2 : delta, at]);
    expect(moves(events)).toEqual([1]);
  });

  it('a few small events under the threshold do not move', () => {
    expect(
      moves([
        [5, 0],
        [5, 16],
        [5, 32],
      ]),
    ).toEqual([]);
  });
});

describe('wheelDelta', () => {
  it('keeps pixels as they come (deltaMode 0)', () => {
    expect(wheelDelta({ deltaY: -37, deltaMode: 0 }, 900)).toBe(-37);
  });

  it('counts a line as 16 px (deltaMode 1)', () => {
    expect(wheelDelta({ deltaY: 3, deltaMode: 1 }, 900)).toBe(48);
  });

  it('counts a page as the page height (deltaMode 2)', () => {
    expect(wheelDelta({ deltaY: -1, deltaMode: 2 }, 900)).toBe(-900);
  });
});

describe('DECK_STEP_EVENT', () => {
  it('is the ds540:deck-step event', () => {
    expect(DECK_STEP_EVENT).toBe('ds540:deck-step');
  });
});

describe('createWheelGesture direction', () => {
  it('moves back for one notch up', () => {
    expect(moves([[-100, 0]])).toEqual([-1]);
  });

  it('moves once the small events of one gesture add up to 40 px', () => {
    expect(moves([[15, 0], [15, 16], [15, 32]])).toEqual([1]);
  });

  it('starts a new gesture after a pause of 200 ms, forgetting what the last one travelled', () => {
    expect(moves([[30, 0], [30, 200]])).toEqual([]);
  });
});
