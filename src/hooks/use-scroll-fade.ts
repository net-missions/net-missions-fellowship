import { useEffect, useRef } from 'react';

const clamp = (n: number) => Math.min(1, Math.max(0, n));

// Ties every [data-fade] inside the returned ref to the page's scroll position: it stays
// clear until the middle of its box nears the middle of the screen, then turns solid.
// Visitors who ask for less motion get none of it: everything is fully shown from the start.
export const useScrollFade = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const fades = [...root.querySelectorAll<HTMLElement>('[data-fade]')];
    let frame = 0;

    const update = () => {
      frame = 0;
      const height = window.innerHeight;
      for (const fade of fades) {
        const box = fade.getBoundingClientRect();
        // 0 while the middle of the box is in the lower third of the screen, 1 once it
        // reaches the middle of the screen.
        const shown = height ? clamp((height * 0.68 - (box.top + box.height / 2)) / (height * 0.16)) : 1;
        fade.style.opacity = shown.toFixed(3);
      }
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  return ref;
};
