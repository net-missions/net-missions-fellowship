import { useEffect, useRef, useState, type ReactNode } from 'react';
import Brush from '@/components/Brush';

// Words with the straw brush swept behind them once they are on screen. They need dark letters.
const Marked = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [swept, setSwept] = useState(() => !window.IntersectionObserver);
  useEffect(() => {
    if (!ref.current || !window.IntersectionObserver) return;
    const view = new IntersectionObserver(([entry]) => entry.isIntersecting && setSwept(true), { threshold: 1 });
    view.observe(ref.current);
    return () => view.disconnect();
  }, []);
  return (
    <span ref={ref} className="relative isolate inline-block">
      <span
        className="absolute -bottom-[0.1em] -left-[0.14em] -right-[0.16em] -top-[0.08em] -z-10 transition-[clip-path] delay-300 duration-700 ease-out motion-reduce:transition-none"
        style={{ clipPath: `inset(0 ${swept ? 0 : 100}% 0 0)` }}
      >
        <Brush />
      </span>
      {children}
    </span>
  );
};

export default Marked;
