import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCw } from 'lucide-react';
import ChurchMap from '@/components/ChurchMap';
import { church } from '@/content/church';
import { route } from '@/content/route';
import type { LabelName, RouteScene } from '@/lib/route-scene';
import { pill } from '@/lib/pill';

const canDraw = () => 'WebGL2RenderingContext' in window && 'IntersectionObserver' in window && 'ResizeObserver' in window;
const prefersStill = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const tag = 'pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap rounded-full leading-none';
const quiet = `${tag} bg-white/90 px-2 py-1 text-[11px] text-foreground sm:text-xs`;
const loud = `${tag} px-2.5 py-1.5 text-xs font-medium text-white sm:px-3 sm:text-sm`;
// Named on OpenStreetMap. Each shows when there is room for it.
const places: [LabelName, string][] = [
  ['hotel', 'The Loft Hotel'],
  ['mission', 'Couples for Christ'],
  ['cityHall', 'City Hall'],
  ['strip', 'The Strip'],
  ['amphitheater', 'Anahaw Amphitheater'],
  ['road', 'Tino Badelles Extension'],
  ['avenue', 'Ubaldo Laya Avenue'],
];
const button = `${pill} h-11 bg-white text-foreground hover:bg-foreground/[0.08]`;

// The way to the church in 3D. RouteSteps gives the same directions in words.
const RouteMap = ({ className }: { className: string }) => {
  const [drawable, setDrawable] = useState(canDraw);
  const [ready, setReady] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<Partial<Record<LabelName, HTMLElement | null>>>({});
  const scene = useRef<RouteScene | null>(null);

  useEffect(() => {
    if (!drawable || !box.current) return;
    let gone = false;
    let seen = false;
    let asked = false;
    const load = async () => {
      try {
        const { createRouteScene } = await import('@/lib/route-scene');
        if (gone || !box.current || !canvas.current) return;
        scene.current = createRouteScene(box.current, canvas.current, labels.current, prefersStill(), () => setDrawable(false));
        setReady(true);
        if (seen) scene.current.play();
      } catch {
        if (!gone) setDrawable(false);
      }
    };
    // Fetched as the map comes near, and played once when it is in view.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || asked) return;
        asked = true;
        near.disconnect();
        load();
      },
      { rootMargin: '600px' },
    );
    const view = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen = true;
        view.disconnect();
        scene.current?.play();
      },
      { threshold: 0.45 },
    );
    near.observe(box.current);
    view.observe(box.current);
    return () => {
      gone = true;
      near.disconnect();
      view.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [drawable]);

  const label = (name: LabelName) => (el: HTMLElement | null) => {
    labels.current[name] = el;
  };

  if (!drawable) return <ChurchMap className={className} />;
  return (
    <div ref={box} className={`relative w-full overflow-hidden rounded-2xl bg-[hsl(200_38%_90%)] ${className}`}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={`3D map of the way from the ${route.start} to ${church.name}`}
        className={`block h-full w-full cursor-grab transition-opacity duration-500 active:cursor-grabbing ${ready ? 'opacity-100' : 'opacity-0'}`}
      />
      <div aria-hidden="true">
        {places.map(([name, text]) => (
          <span key={name} ref={label(name)} className={quiet}>{text}</span>
        ))}
        <span ref={label('start')} className={`${loud} bg-foreground`}>Start: waiting shed</span>
        <span ref={label('church')} className={`${loud} bg-primary`}>{church.name}</span>
      </div>
      <a
        className="absolute right-3 top-3 rounded-full bg-white/85 px-2 py-1 text-[10px] leading-none text-foreground/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground"
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
      >
        © OpenStreetMap contributors, Microsoft, Copernicus
      </a>
      <div className="absolute bottom-3 right-3 flex gap-2">
        <button type="button" className={`${button} px-4 text-sm`} onClick={() => scene.current?.play()}>
          Replay
        </button>
        <button type="button" aria-label="Turn the map" className={`${button} w-11`} onClick={() => scene.current?.turn(Math.PI / 4)}>
          <RotateCw className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Zoom out" className={`${button} w-11`} onClick={() => scene.current?.zoom(1.35)}>
          <Minus className="h-4 w-4" />
        </button>
        <button type="button" aria-label="Zoom in" className={`${button} w-11`} onClick={() => scene.current?.zoom(1 / 1.35)}>
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default RouteMap;
