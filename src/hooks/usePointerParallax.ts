import { useCallback, useEffect, useRef } from 'react';

/**
 * Subtle pointer parallax for desktop fine-pointer devices only.
 * Writes --px and --py CSS variables via requestAnimationFrame without React re-renders.
 */
export function usePointerParallax<T extends HTMLElement = HTMLDivElement>(strength = 10) {
  const containerRef = useRef<T | null>(null);
  const frameRef = useRef<number | null>(null);
  const enabledRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    enabledRef.current = Boolean(finePointer && !reduced);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<T>) => {
      if (!enabledRef.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;

      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      frameRef.current = requestAnimationFrame(() => {
        if (!containerRef.current) return;
        containerRef.current.style.setProperty('--px', (relX * strength).toFixed(2));
        containerRef.current.style.setProperty('--py', (relY * strength).toFixed(2));
      });
    },
    [strength]
  );

  const onMouseLeave = useCallback(() => {
    if (!enabledRef.current || !containerRef.current) return;
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
    }
    containerRef.current.style.setProperty('--px', '0');
    containerRef.current.style.setProperty('--py', '0');
  }, []);

  return { containerRef, onMouseMove, onMouseLeave };
}
