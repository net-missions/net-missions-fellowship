import { useLayoutEffect, useRef } from 'react';
import Jeepney from '@/components/Jeepney';
import { clamp } from '@/lib/ink';
import { column } from '@/lib/pill';

// Leads from when to where: a jeepney drives in below the service times as the visitor scrolls, and pulls up
// over "Come in person". The one in the map below takes the ride from there. Visitors who ask for less
// motion find it parked.
const RideThere = () => {
  const strip = useRef<HTMLDivElement>(null);
  const jeep = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const road = strip.current;
    const car = jeep.current;
    if (!road || !car || !window.IntersectionObserver || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const wheels = [...car.querySelectorAll('[data-wheel]')];
    const body = car.querySelector('[data-body]')!;
    let frame = 0;
    let last = 0;
    // How much of the way is left: 1 off the screen, 0 parked.
    let left = -1;

    const draw = (now: number) => {
      const box = road.getBoundingClientRect();
      const seen = document.documentElement.clientHeight;
      const goal = (1 - clamp((seen - box.bottom) / (seen * 0.42))) ** 1.5;
      const step = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const before = left < 0 ? goal : left;
      left = before + (goal - before) * (1 - Math.exp(-step * 4.5));
      const parent = car.offsetParent!.getBoundingClientRect();
      const way = box.right - parent.left - car.offsetLeft + 12;
      const size = car.offsetWidth / 344;
      const x = left * way;
      const speed = step ? ((before - left) * way) / step : 0;
      car.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      for (const wheel of wheels) {
        wheel.setAttribute('transform', `rotate(${(((x / (19 * size)) * 180) / Math.PI).toFixed(2)} ${wheel.getAttribute('data-wheel')} 122)`);
      }
      // It rocks a little on the road, and sits back while it drives.
      const drive = clamp(Math.abs(speed) / 500);
      body.setAttribute('transform', `translate(0 ${(Math.sin(x / 17) * drive * 1.3).toFixed(2)}) rotate(${(Math.sign(speed) * drive * 0.9).toFixed(3)} 271 122)`);
    };
    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    draw(0);
    const view = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      frame = entry.isIntersecting ? requestAnimationFrame(loop) : 0;
    });
    view.observe(road);
    return () => {
      cancelAnimationFrame(frame);
      view.disconnect();
    };
  }, []);

  return (
    <div ref={strip} aria-hidden data-ride className="relative mb-10 h-28 overflow-hidden md:mb-14 md:h-40">
      {/* The hills of the opening scene. */}
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-2 h-full w-full text-foreground/[0.05]">
        <path fill="currentColor" d="M0 300V190C90 150 150 90 240 100s120 70 210 50S620 30 720 40s130 110 230 100 160-60 250-40v200Z" />
      </svg>
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="absolute inset-x-0 bottom-2 h-[55%] w-full text-foreground/[0.07]">
        <path fill="currentColor" d="M0 300V120c120-60 210-20 320 30s200 40 320 10 190-110 300-90 180 70 260 60v170Z" />
      </svg>
      {/* The street of the map: white, with grey edges. */}
      <div className="absolute inset-x-0 bottom-0 h-4 border-y-2 border-[#93a6ad] bg-white md:h-5" />
      <div className={`${column} relative h-full`}>
        <div ref={jeep} className="absolute bottom-1.5 left-5 w-48 will-change-transform md:bottom-2 md:left-8 md:w-72">
          <Jeepney />
        </div>
      </div>
    </div>
  );
};

export default RideThere;
