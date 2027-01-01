import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Bullets } from '../../atoms/Bullets';
import { Button } from '../../atoms/Button';
import styles from './Carousel.module.css';
import { CAROUSEL_DEFAULTS } from './types';
import type { CarouselProps } from './types';

/**
 * Carousel is a strip that is paged with the dots below. It can advance by itself, but not by default.
 */
export function Carousel({
  items,
  label,
  controls = CAROUSEL_DEFAULTS.controls,
  header,
  itemWidth,
  autoplay,
  itemLabel = CAROUSEL_DEFAULTS.itemLabel,
  className,
}: CarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stopsRef = useRef<number[]>([]);
  const [current, setCurrent] = useState(1);
  const [pages, setPages] = useState(items.length);
  const [paused, setPaused] = useState(false);
  const count = items.length;

  // With a header, dots alone do not exist: they go to the header row with the arrows.
  const mode = header && controls === 'dots' ? 'row' : controls;

  const nearestPage = useCallback((left: number) => {
    const stops = stopsRef.current;
    let nearest = 0;
    stops.forEach((stop, i) => {
      if (Math.abs(stop - left) < Math.abs(stops[nearest] - left)) nearest = i;
    });
    return nearest + 1;
  }, []);

  // Pages are the distinct scroll positions: the last slots that fit in the view share the end of the strip
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const slots = Array.from(track.children) as HTMLElement[];
      const measurable = track.clientWidth > 0;
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      const origin = slots[0]?.offsetLeft ?? 0;
      const stops: number[] = [];
      slots.forEach((slot, i) => {
        if (!measurable) {
          stops.push(i);
          return;
        }
        const offset = slot.offsetLeft - origin;
        const stop = max - offset < 2 ? max : offset;
        if (!stops.length || stop - stops[stops.length - 1] >= 2) stops.push(stop);
      });
      if (!stops.length) stops.push(0);
      stopsRef.current = stops;
      setPages(stops.length);
      setCurrent(nearestPage(track.scrollLeft));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, [count, itemWidth, nearestPage]);

  const goTo = useCallback(
    (page: number) => {
      const track = trackRef.current;
      const stops = stopsRef.current;
      if (!track || !stops.length) return;
      const index = ((page - 1 + stops.length) % stops.length) + 1;
      track.scrollTo({ left: stops[index - 1], behavior: 'smooth' });
      setCurrent(index);
    },
    [],
  );

  // Keep the current page in sync with manual scrolling (touch, trackpad)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => setCurrent(nearestPage(track.scrollLeft));
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => track.removeEventListener('scroll', onScroll);
  }, [nearestPage]);

  // Autoplay: off by default, paused on hover/focus, off with reduced motion
  useEffect(() => {
    if (!autoplay || paused || pages < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => goTo(current + 1), autoplay);
    return () => window.clearInterval(id);
  }, [autoplay, paused, current, pages, goTo]);

  const arrows = (
    <div className={styles.arrows}>
      <Button variant="ghost" icon={<ChevronLeft />} iconOnly onClick={() => goTo(current - 1)}>
        Anterior
      </Button>
      <Button variant="ghost" icon={<ChevronRight />} iconOnly onClick={() => goTo(current + 1)}>
        Siguiente
      </Button>
    </div>
  );
  const dots = (
    <div className={styles.dots}>
      <Bullets count={pages} current={current} onSelect={goTo} itemLabel={itemLabel} label={label} />
    </div>
  );

  const classes = [styles.carousel, mode === 'sides' ? styles.sides : '', className ?? ''].filter(Boolean).join(' ');

  return (
    <section
      className={classes}
      role="region"
      aria-roledescription="carrusel"
      aria-label={label}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {header ? (
        <div className={styles.headerRow}>
          {header}
          {mode === 'row' ? arrows : null}
        </div>
      ) : null}

      <div className={styles.window}>
        <div ref={trackRef} className={styles.track} style={itemWidth ? ({ '--carousel-item': itemWidth } as React.CSSProperties) : undefined}>
          {items.map((item, i) => (
            <div key={i} className={styles.slot} aria-roledescription="diapositiva" aria-label={`${i + 1} de ${count}`}>
              {item}
            </div>
          ))}
        </div>
      </div>

      {mode === 'sides' ? (
        <>
          <div className={[styles.side, styles.sidePrev].join(' ')}>
            <Button variant="ghost" icon={<ChevronLeft />} iconOnly onClick={() => goTo(current - 1)}>
              Anterior
            </Button>
          </div>
          <div className={[styles.side, styles.sideNext].join(' ')}>
            <Button variant="ghost" icon={<ChevronRight />} iconOnly onClick={() => goTo(current + 1)}>
              Siguiente
            </Button>
          </div>
        </>
      ) : null}

      {mode === 'dots' ? dots : null}
      {mode === 'row' && !header ? (
        <div className={styles.row}>
          {dots}
          {arrows}
        </div>
      ) : null}
    </section>
  );
}
