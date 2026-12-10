import { useEffect, useRef, useState } from 'react';
import { interpolateRecord } from '../engine/easing';

/**
 * Smoothly interpolates a numeric record over `durationMs` using requestAnimationFrame.
 * Ideal for animating SVG geometry (heights, coordinates, gauges) cleanly at 60fps.
 */
export function useAnimatedValues<T extends Record<string, number>>(
  target: T,
  durationMs = 460
): T {
  const [current, setCurrent] = useState<T>(target);
  const currentRef = useRef<T>(target);
  const targetKey = JSON.stringify(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || durationMs <= 0) {
      currentRef.current = target;
      setCurrent(target);
      return;
    }

    const startValues = { ...currentRef.current };
    const endValues = { ...target };
    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const next = interpolateRecord(startValues, endValues, progress);
      currentRef.current = next;
      setCurrent(next);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetKey, durationMs]);

  return current;
}
