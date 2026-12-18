import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { church } from '@/content/church';
import { drawCatch, drawNet, LAND, RELEASE } from '@/lib/cast-net';

// The water is heavy, so its code only loads when the scene is near the screen.
const WaterTank = lazy(() => import('@/components/WaterTank'));

// Height of the water, as a share of the scene.
const WATER = 0.38;
// On the drawing: where the hands are, and the line the boat floats on (shares of its size).
const HANDS = { x: 0.22, y: 0.14 };
// Seconds the net is in the air.
const FLIGHT = 1.25;
const WATERLINE = 0.88;

// Middle of the floating letters, where the net comes down (shares of the width).
const ROW_X = { wide: 0.33, phone: 0.36 };

// Turns the letters upright more firmly than the tank's default.
const TANK = { righting: 40 };

const clamp = (n: number) => Math.min(1, Math.max(0, n));

// If the water cannot load or run, the rest of the scene still shows.
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render = () => (this.state.failed ? null : this.props.children);
}

// The church's name as a picture: a fisherman throws a net over the water as the visitor
// scrolls. The scene stays on screen while the page scrolls past it, and the hills
// and the boat move at different speeds. Visitors who ask for less motion get one
// still screen with the net open in the air.
const NetScene = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const boatRef = useRef<HTMLImageElement>(null);
  const netRef = useRef<HTMLCanvasElement>(null);
  const splash = useRef<((x: number, width: number) => void) | null>(null);
  const [near, setNear] = useState(false);
  const [phone, setPhone] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const boat = boatRef.current;
    const canvas = netRef.current;
    if (!section || !stage || !boat || !canvas || !window.IntersectionObserver) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const layers = [...stage.querySelectorAll<HTMLElement>('[data-depth]')];
    const color = getComputedStyle(stage).color;
    let frame = 0;
    let shown = -1;
    let last = 0;

    const draw = (now: number) => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const box = section.getBoundingClientRect();
      const room = box.height - height;
      // 0 when the scene locks to the screen, 1 when it lets go; a little below 0 on the way in.
      const scrolled = room > 1 ? -box.top / room : 0;
      const goal = still ? 0.5 : clamp(scrolled * 1.12);
      const step = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const before = shown;
      const inAir = shown > RELEASE && shown < LAND;
      if (shown < 0 || still) {
        shown = goal;
      } else if (goal > RELEASE && (inAir || (shown <= RELEASE && goal - shown < 0.02))) {
        // Once let go, the net finishes its flight at its own speed, wherever the scroll stops.
        shown = Math.min(LAND, Math.max(shown, RELEASE) + ((LAND - RELEASE) / FLIGHT) * step);
      } else {
        // Otherwise follow the scroll smoothly, so a mouse wheel's jumps don't show.
        const next = shown + (goal - shown) * (1 - Math.exp(-step * 7));
        shown = shown <= RELEASE ? Math.min(next, RELEASE + 0.001) : goal > RELEASE ? Math.max(next, LAND) : next;
      }

      const time = still ? 0 : now / 1000;
      const drift = still ? 0 : Math.min(1, Math.max(-1, scrolled));
      for (const layer of layers) {
        layer.style.transform = `translate3d(0, ${(drift * Number(layer.dataset.depth) * height).toFixed(1)}px, 0)`;
      }

      // The boat leans back before the throw, forward with it, then rocks on the water.
      const cast = clamp((shown - RELEASE * 0.5) / (RELEASE * 0.8));
      const lean = 6 - 9 * cast * cast * (3 - 2 * cast) + Math.sin(time * 1.1) * 0.8;
      const boatWidth = boat.offsetWidth;
      const boatHeight = boat.offsetHeight;
      const waterY = height * (1 - WATER);
      const bob = Math.sin(time * 0.9) * 3;
      boat.style.transform = `translate3d(0, ${bob.toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;

      const ratio = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // The hands, after the boat's lean about the point it floats on.
      const pivot = { x: boat.offsetLeft + boatWidth / 2, y: waterY };
      const dx = boatWidth * (HANDS.x - 0.5);
      const dy = boatHeight * (HANDS.y - WATERLINE);
      const angle = (lean * Math.PI) / 180;
      const hand = {
        x: pivot.x + dx * Math.cos(angle) - dy * Math.sin(angle),
        y: pivot.y + bob + dx * Math.sin(angle) + dy * Math.cos(angle),
      };
      const wide = width >= 768;
      setPhone(!wide);
      const radius = wide ? Math.min(width * 0.2, height * 0.42) : width * 0.3;
      const target = { x: width * (wide ? ROW_X.wide : ROW_X.phone), y: waterY };
      // Dark against the sky, white under the water.
      const haulX = pivot.x - boatWidth * 0.5 + radius * 0.2;
      const shot = { t: shown, hand, target, haulX, radius, depth: height * WATER * 0.62, time };
      drawCatch(ctx, shot, color);
      for (const [top, tall, ink] of [[0, waterY, color], [waterY, height - waterY, '#ffffff']] as const) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, top, width, tall);
        ctx.clip();
        drawNet(ctx, shot, ink);
        ctx.restore();
      }

      if (!still && before >= 0 && before < LAND && shown >= LAND) splash.current?.(target.x / width, (radius * 2) / width);
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };
    const onResize = () => draw(0);

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        loader.disconnect();
      },
      { rootMargin: '100% 0px' },
    );
    loader.observe(section);
    // Draw only while the scene is on screen.
    const viewer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      frame = entry.isIntersecting ? requestAnimationFrame(still ? draw : loop) : 0;
    });
    viewer.observe(section);
    boat.addEventListener('load', onResize);
    if (still) window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(frame);
      loader.disconnect();
      viewer.disconnect();
      boat.removeEventListener('load', onResize);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[280svh] motion-reduce:h-[100svh]">
      <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden">
        <svg
          aria-hidden
          data-depth="0.1"
          viewBox="0 0 1200 300"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-[34%] h-[34%] w-full text-foreground/[0.05]"
        >
          <path fill="currentColor" d="M0 300V190C90 150 150 90 240 100s120 70 210 50S620 30 720 40s130 110 230 100 160-60 250-40v200Z" />
        </svg>
        <svg
          aria-hidden
          data-depth="0.04"
          viewBox="0 0 1200 300"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-[34%] h-[20%] w-full text-foreground/[0.07]"
        >
          <path fill="currentColor" d="M0 300V120c120-60 210-20 320 30s200 40 320 10 190-110 300-90 180 70 260 60v170Z" />
        </svg>

        <div className="absolute inset-x-0 top-[13%] mx-auto max-w-6xl px-4">
          <h2 className="max-w-[11em] text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
            {church.tagline}
          </h2>
        </div>

        {/* Behind the water, so the hull sits in it. */}
        <img
          ref={boatRef}
          src="/photos/scene/fisherman.webp"
          alt="A fisherman standing in a small outrigger boat, throwing a net"
          width={1200}
          height={819}
          className="absolute right-[-12%] h-auto w-[50vw] max-w-none md:right-[4%] md:w-[min(40vw,66svh)]"
          style={{ top: `${(1 - WATER) * 100}%`, translate: `0 -${WATERLINE * 100}%`, transformOrigin: `50% ${WATERLINE * 100}%` }}
        />

        <div aria-hidden className="absolute inset-0">
          {near && (
            <Quiet>
              <Suspense fallback={null}>
                <WaterTank
                  digits="NET"
                  digitSize={phone ? 130 : 84}
                  rowX={phone ? ROW_X.phone : ROW_X.wide}
                  digitColor="#c41212"
                  background="transparent"
                  waterColor="#4b7f9e"
                  waterLevel={WATER * 100}
                  life={{ fish: 8, crabs: 2, kelp: 6 }}
                  interaction={{ scroll: false }}
                  advanced={TANK}
                  splashRef={splash}
                  style={{ aspectRatio: 'auto' }}
                />
              </Suspense>
            </Quiet>
          )}
        </div>
        <canvas ref={netRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
      </div>
    </section>
  );
};

export default NetScene;
