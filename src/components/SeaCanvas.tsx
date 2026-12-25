import { useEffect, useRef } from 'react';
import type { Sea } from '@/lib/sea-strip';

// A strip of moving water that draws only while it is on screen. `draw` must not change between renders.
const SeaCanvas = ({ draw, className }: { draw: (ctx: CanvasRenderingContext2D, sea: Sea) => void; className: string }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !window.IntersectionObserver) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let frame = 0;
    const paint = (now: number) => {
      const box = canvas.getBoundingClientRect();
      const { clientWidth: width, clientHeight: height } = canvas;
      const seen = document.documentElement.clientHeight;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const [w, h] = [Math.round(width * ratio), Math.round(height * ratio)];
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      draw(ctx, { width, height, time: still ? 1.4 : now / 1000, passed: still ? 1 : Math.min(1, Math.max(0, (seen - box.top) / seen)) });
      frame = requestAnimationFrame(paint);
    };
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      frame = entry.isIntersecting ? requestAnimationFrame(paint) : 0;
    });
    view.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      view.disconnect();
    };
  }, [draw]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none block w-full ${className}`} />;
};

export default SeaCanvas;
