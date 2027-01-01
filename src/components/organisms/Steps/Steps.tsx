import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { DECK_STEP_EVENT } from '../Deck/wheel';
import type { DeckStepDetail } from '../Deck/wheel';
import { keyTarget } from '../../../utils/keyTarget';
import styles from './Steps.module.css';
import { StepOnContext, StepsContext, useSteps } from './StepsContext';
import type { StepProps, StepsProps } from './types';

/**
 * Steps is a block the keyboard walks through, step by step, while it is on screen: the same
 * arrow that moves between stops first lights the next step; when the steps run out, it moves on.
 * Inside a Deck with wheel="stops", a wheel gesture does the same as the arrow.
 * Ported from the talks' [data-pasos] mechanic.
 */
export function Steps({ total, children, onStep, className }: StepsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(-1);
  const [guided, setGuided] = useState(false);

  const go = useCallback(
    (n: number) => {
      setCurrent(n);
      onStep?.(n);
    },
    [onStep],
  );

  // Light step 0 when the block arrives (80 % of the window); the rest waits for the arrow
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !guided) {
          setGuided(true);
          go(0);
        }
      },
      { rootMargin: '0px 0px -20% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [guided, go]);

  // Capture-phase keys: before the deck's own navigation. The deck's wheel gestures (wheel="stops")
  // arrive as a cancelable step event: taking one is cancelling it, so the deck stays on its stop.
  useEffect(() => {
    const inView = () => {
      const el = ref.current;
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight * 0.75 && r.bottom > window.innerHeight * 0.25;
    };
    /** Moves one step if the block can; true when it took the gesture. */
    const advance = (fwd: boolean): boolean => {
      if (!guided) {
        setGuided(true);
        go(0);
        return true;
      }
      if (fwd && current < total) {
        go(current + 1);
        return true;
      }
      if (!fwd && current > 0) {
        go(current - 1);
        return true;
      }
      return false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = keyTarget(e.target);
      if (target === 'field') return;
      if (document.querySelector('dialog[open]')) return;
      if (!inView()) return;
      const k = e.key;
      const space = k === ' ' || k === 'Spacebar';
      if (space && target === 'control') return;
      const fwd = k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || (space && !e.shiftKey);
      const back = k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || (space && e.shiftKey);
      if (!fwd && !back) return;
      if (advance(fwd)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    };
    const onDeckStep = (e: Event) => {
      if (e.defaultPrevented || !inView()) return;
      if (advance((e as CustomEvent<DeckStepDetail>).detail.direction > 0)) e.preventDefault();
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener(DECK_STEP_EVENT, onDeckStep);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener(DECK_STEP_EVENT, onDeckStep);
    };
  }, [guided, current, total, go]);

  return (
    <StepsContext.Provider value={{ current: guided ? current : Infinity, total, guided }}>
      <div ref={ref} className={[styles.steps, className ?? ''].filter(Boolean).join(' ')} data-steps="" data-guided={guided ? '' : undefined} data-current={guided ? current : undefined}>
        {children}
      </div>
    </StepsContext.Provider>
  );
}

/** Step is a piece of a Steps block that shows from a step on (and, optionally, until another). */
export function Step({ from = 0, to, collapse = false, children, className }: StepProps) {
  const { current } = useSteps();
  const on = current >= from && (to === undefined || current < to);
  return (
    <StepOnContext.Provider value={on}>
      <div className={[styles.step, collapse ? styles.collapse : '', className ?? ''].filter(Boolean).join(' ')} data-on={on ? '' : undefined} aria-hidden={on ? undefined : true} inert={!on}>
        {children}
      </div>
    </StepOnContext.Provider>
  );
}

/** PanelStack puts several Steps in the same cell: only the one of the step shows. */
export function PanelStack({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={[styles.stack, className ?? ''].filter(Boolean).join(' ')}>{children}</div>;
}
