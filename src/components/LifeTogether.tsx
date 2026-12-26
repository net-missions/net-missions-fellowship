import { useLayoutEffect, useRef } from 'react';
import PhotoBanner from '@/components/PhotoBanner';
import PhotoRow from '@/components/PhotoRow';
import { lifeTogether } from '@/content/photos';
import { column, title } from '@/lib/pill';

// Room for the menu above the section while it is held.
const MENU = 72;

// The section holds still under the menu while the two rows of photos slide past in opposite directions, and lets the
// page go on once the last photo has been shown. With reduced motion nothing is held and the rows are moved by hand.
const LifeTogether = () => {
  const section = useRef<HTMLElement>(null);
  const held = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const outer = section.current;
    const inner = held.current;
    if (!outer || !inner || !window.matchMedia || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rows = [...inner.querySelectorAll<HTMLElement>('[role="group"]')].map((element, i) => ({
      element,
      // The first row runs from its start to its end, the second the other way.
      forward: i % 2 === 0,
      at: 0,
    }));
    let top = 0;
    let travel = 0;
    let way = 0;
    let frame = 0;

    const slide = () => {
      frame = 0;
      const passed = travel ? (top - outer.getBoundingClientRect().top) / travel : 0;
      // A short rest at both ends, so the first and last photos can be seen.
      const next = Math.min(1, Math.max(0, (passed - 0.05) / 0.85));
      if (next === way) return;
      for (const row of rows) {
        const { element, forward } = row;
        // Carry on from wherever a visitor has swiped the row to, and still arrive at its end.
        if (Math.abs(element.scrollLeft - row.at) > 1.5) row.at = element.scrollLeft;
        const far = element.scrollWidth - element.clientWidth;
        const onward = next > way;
        const goal = onward === forward ? far : 0;
        row.at += (goal - row.at) * (onward ? (next - way) / (1 - way) : (way - next) / way);
        element.scrollLeft = row.at;
      }
      way = next;
    };
    const measure = () => {
      // Unlike innerHeight, this stays the same while a phone hides its address bar.
      const tall = document.documentElement.clientHeight;
      const far = rows.map(({ element }) => element.scrollWidth - element.clientWidth);
      // Long enough to see every photo, but never much more than one screen of scrolling.
      travel = Math.min(Math.max(0, ...far) * 0.5, tall * 1.2);
      // Measured against the screen with a phone's address bar hidden, as it is on the way down.
      inner.style.top = `min(${MENU}px, calc(100lvh - ${inner.offsetHeight}px))`;
      top = parseFloat(getComputedStyle(inner).top) || 0;
      outer.style.height = `${inner.offsetHeight + travel}px`;
      way = 0;
      rows.forEach((row, i) => {
        row.at = row.forward ? 0 : far[i];
        row.element.scrollLeft = row.at;
      });
      slide();
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(slide);
    };
    let size = '';
    const resize = () => {
      const { clientWidth, clientHeight } = document.documentElement;
      if (size === (size = `${clientWidth}x${clientHeight}`)) return;
      measure();
    };

    resize();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resize);
      outer.style.height = '';
      inner.style.top = '';
    };
  }, []);

  return (
    <section ref={section}>
      {/* Fills the screen below the menu, short of one gap; the big photo takes up the slack. */}
      <div ref={held} className="sticky flex min-h-[calc(100lvh-5.25rem)] flex-col">
        <PhotoBanner photo={lifeTogether} low>
          <h2 className={`${column} ${title}`}>Life together</h2>
        </PhotoBanner>
        <PhotoRow />
      </div>
    </section>
  );
};

export default LifeTogether;
