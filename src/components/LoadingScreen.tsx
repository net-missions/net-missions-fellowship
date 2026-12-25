import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
// The church logo cut into layers on one canvas, so its parts can move on their own.
import base from '@/assets/logo/base.png';
import flame from '@/assets/logo/flame.png';
import legLeft from '@/assets/logo/leg-left.png';
import legRight from '@/assets/logo/leg-right.png';
import Brush from '@/components/Brush';
import { church } from '@/content/church';

// Longest the screen can stay up, even if the page or GSAP stalls.
const MAX_MS = 6500;
export const LOADER_SEEN_KEY = 'nmf-loader-seen';

// Air bubbles: place across the screen in percent, size in pixels, delay in seconds.
const BUBBLES = [
  [14, 9, 0.1], [27, 16, 0.5], [38, 7, 0], [46, 11, 0.8], [57, 8, 0.3], [64, 18, 0.65], [76, 10, 0.15], [88, 13, 0.9],
];
// Bubbles left behind by the logo on its way up: sideways place in pixels, size in pixels, moment of the climb (0 to 1).
const TRAIL = [
  [-46, 9, 0.02], [30, 14, 0.05], [-14, 7, 0.09], [58, 8, 0.13], [-64, 12, 0.17], [12, 10, 0.21], [44, 6, 0.26],
  [-34, 8, 0.31], [70, 11, 0.36], [-8, 6, 0.42],
];
// Drops thrown up when the logo leaves the water: how far sideways, how high, size, all in pixels.
const DROPS = [
  [-92, 58, 7], [-64, 96, 10], [-38, 74, 6], [-16, 118, 8], [14, 90, 6], [36, 126, 10], [60, 80, 7], [94, 62, 9],
];
// Beams of light from the surface: place in percent, width in pixels, strength.
const BEAMS = [[8, 130, 0.16], [30, 70, 0.1], [47, 190, 0.18], [72, 90, 0.12], [90, 150, 0.1]];
// The same blues as the sea on the home page, so the one turns into the other.
const SEA = 'linear-gradient(to bottom, rgb(76 126 157), rgb(62 102 128) 12%, rgb(43 68 85) 38%, hsl(var(--deep)))';

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const alreadySeen = () => {
  try {
    return sessionStorage.getItem(LOADER_SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

const markSeen = () => {
  try {
    sessionStorage.setItem(LOADER_SEEN_KEY, '1');
  } catch {
    // Private mode can refuse storage; the loader then shows on each visit.
  }
};

const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === 'complete') return resolve();
    window.addEventListener('load', () => resolve(), { once: true });
  });

// Opens under water: the logo rises from the deep, then the water drains away to the waterline of the home page, or
// right off the screen on other pages.
const LoadingScreen = () => {
  const [show, setShow] = useState(() => !alreadySeen() && !prefersReducedMotion());
  const rootRef = useRef<HTMLDivElement>(null);

  // Layout effect so the hidden starting states are set before the first paint.
  useLayoutEffect(() => {
    if (!show) return;
    markSeen();
    const root = rootRef.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let done = false;
    const close = () => {
      if (done) return;
      done = true;
      setShow(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    const fallback = window.setTimeout(close, MAX_MS);

    const ctx = gsap.context(() => {
      gsap.set('[data-leg], [data-flame], [data-glow], [data-bubble]', { autoAlpha: 0 });
      gsap.set('[data-flame]', { scale: 0 });
      gsap.set('[data-word]', { yPercent: 115 });
      gsap.set('[data-city]', { clipPath: 'inset(0 100% 0 0)' });

      const deep = window.innerHeight * 0.75;
      const RISE = 1.25;
      const CLIMB = 'back.out(1.15)';
      const climb = gsap.parseEase(CLIMB);

      const intro = gsap
        .timeline()
        // 1. The red shape floats up from the deep, swaying as it comes, and settles just under where it overshot.
        .fromTo('[data-mark]', { y: deep }, { y: 0, duration: RISE, ease: CLIMB }, 0)
        .fromTo(
          '[data-mark]',
          { rotate: -26 },
          { keyframes: { rotate: [-26, 15, -7, 0], ease: 'sine.inOut' }, duration: RISE + 0.35 },
          0,
        )
        .to('[data-glow]', { autoAlpha: 1, duration: 0.9 }, 0.4)
        // 2. The two legs step up from below.
        .fromTo(
          '[data-leg]',
          { yPercent: 22, rotate: (i) => (i === 0 ? 28 : -28) },
          { autoAlpha: 1, yPercent: 0, rotate: 0, duration: 0.55, ease: 'back.out(2)', stagger: 0.1 },
          0.65,
        )
        // 3. The flame catches.
        .to('[data-flame]', { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'elastic.out(1, 0.5)' }, 0.95)
        // 4. The name, then the city, swept in with the straw brush.
        .to('[data-word]', { yPercent: 0, duration: 0.6, ease: 'power3.out', stagger: 0.09 }, 1.1)
        .to('[data-city]', { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'power2.out' }, 1.55)
        // Brisk, so visitors are not kept from the page.
        .timeScale(1.35);

      // The flame keeps flickering, bubbles keep rising and the waves keep rolling.
      const flicker = gsap.to('[data-flicker]', {
        scaleY: 'random(0.96, 1.08)',
        scaleX: 'random(0.95, 1.04)',
        skewX: 'random(-3, 3)',
        duration: 0.16,
        repeat: -1,
        repeatRefresh: true,
        delay: 1.2,
      });
      gsap.utils.toArray<HTMLElement>('[data-bubble]').forEach((bubble, i) => {
        const [, size, delay] = BUBBLES[i];
        // Bigger bubbles rise faster.
        const duration = 3.4 - size * 0.08;
        gsap.fromTo(
          bubble,
          { y: 0, autoAlpha: 1 },
          { y: -window.innerHeight * 1.1, duration, ease: 'power1.in', repeat: -1, delay, immediateRender: false },
        );
        gsap.to(bubble, { x: i % 2 ? 14 : -14, duration: 0.7, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      });
      gsap.utils.toArray<HTMLElement>('[data-trail]').forEach((bubble, i) => {
        const [side, size, moment] = TRAIL[i];
        // Let go where the logo is at that moment, then left to rise and spread more slowly than it.
        const y = deep * (1 - climb(moment));
        gsap.fromTo(
          bubble,
          { x: side * 0.5, y: y + 60, scale: 0.4, autoAlpha: 0.95 },
          {
            keyframes: { x: [side * 0.5, side * 1.3, side * 0.9, side * 1.6], ease: 'sine.inOut' },
            y: y - 190 - size * 14,
            scale: 1,
            duration: 1.7,
            ease: 'power1.out',
            delay: (moment * RISE) / 1.35,
            immediateRender: false,
          },
        );
        gsap.to(bubble, { autoAlpha: 0, duration: 0.5, delay: (moment * RISE) / 1.35 + 1.2 });
      });
      // The light sways as the surface moves above it.
      gsap.utils.toArray<HTMLElement>('[data-beam]').forEach((beam, i) => {
        gsap.fromTo(
          beam,
          { rotate: 13 + (i % 3), opacity: i % 2 ? 0.55 : 1 },
          { rotate: 19 - (i % 2) * 2, opacity: i % 2 ? 1 : 0.6, duration: 1.7 + i * 0.25, ease: 'sine.inOut', yoyo: true, repeat: -1 },
        );
      });
      const bob = gsap
        .timeline({ repeat: -1, yoyo: true, delay: 1.2, defaults: { duration: 1.1, ease: 'sine.inOut' } })
        .to('[data-bob]', { y: -9, rotate: 2.5 });
      gsap.to('[data-wave="near"]', { xPercent: -50, duration: 5, ease: 'none', repeat: -1 });
      gsap.fromTo('[data-wave="far"]', { xPercent: -50 }, { xPercent: 0, duration: 7, ease: 'none', repeat: -1 });

      // 5. Once the page has loaded, the water drains to its place in the scene and the logo to its place in the header.
      Promise.all([pageLoaded(), new Promise((r) => intro.eventCallback('onComplete', r))]).then(() => {
        if (done) return;
        const mark = root?.querySelector<HTMLElement>('[data-mark]');
        const sea = root?.querySelector<HTMLElement>('[data-sea]');
        const target = document.querySelector('header img')?.getBoundingClientRect();
        const line = document.querySelector('[data-water]')?.getBoundingClientRect().top;
        const tall = window.innerHeight;
        const settles = line !== undefined && line > 0 && line < tall;
        const DRAIN = 1.1;

        // Drops fly up from the logo as the surface falls past it.
        let splashed = false;
        const splash = () => {
          if (splashed || !mark || !sea) return;
          const box = mark.getBoundingClientRect();
          const surface = Number(gsap.getProperty(sea, 'y'));
          if (surface < box.top + box.height * 0.45) return;
          splashed = true;
          gsap.set('[data-drop]', { left: box.left + box.width / 2, top: surface });
          ctx.add(() => {
            gsap.utils.toArray<HTMLElement>('[data-drop]').forEach((drop, i) => {
              const [side, high] = DROPS[i];
              gsap.set(drop, { autoAlpha: 1, x: side * 0.35, y: 0, scale: 1 });
              gsap.to(drop, { x: side, duration: 0.62, ease: 'none' });
              gsap
                .timeline()
                .to(drop, { y: -high, duration: 0.27, ease: 'power2.out' })
                .to(drop, { y: 70, scale: 0.5, duration: 0.35, ease: 'power2.in' })
                .to(drop, { autoAlpha: 0, duration: 0.12 }, '-=0.12');
            });
          });
        };

        const outro = gsap.timeline({ delay: 0.15, onComplete: close });
        outro
          .add(() => {
            flicker.kill();
            bob.kill();
          }, 0)
          .to('[data-flicker]', { scale: 1, skewX: 0, duration: 0.2 }, 0)
          .to('[data-skip], [data-glow]', { autoAlpha: 0, duration: 0.25 }, 0)
          // The name goes down with the water.
          .to('[data-text]', { y: 110, duration: 0.45, ease: 'power2.in' }, 0)
          .to('[data-text]', { autoAlpha: 0, duration: 0.3 }, 0.12)
          .to('[data-sea]', { y: settles ? line : tall + 90, duration: DRAIN, ease: 'power2.inOut', onUpdate: splash }, 0)
          // Waves build while it falls, and it tips from side to side before it lies still.
          .to('[data-swell]', { scaleY: 2.3, duration: DRAIN * 0.55, ease: 'sine.inOut' }, 0)
          .to('[data-swell]', { scaleY: 0.9, duration: DRAIN * 0.7, ease: 'sine.inOut' }, DRAIN * 0.55)
          .to(
            '[data-sea]',
            { keyframes: { skewY: [0, 1.5, -1, 0.35, 0], ease: 'sine.inOut' }, duration: DRAIN },
            DRAIN * 0.35,
          );
        if (mark && target?.width) {
          const box = mark.getBoundingClientRect();
          const x = target.left + target.width / 2 - (box.left + box.width / 2);
          // Measured without the bobbing, which ends on the way.
          const y = target.top + target.height / 2 - (box.top + box.height / 2) + Number(gsap.getProperty('[data-bob]', 'y'));
          outro
            .to('[data-bob]', { y: 0, rotate: 0, duration: 0.5, ease: 'sine.inOut' }, 0)
            // Across later than up, so it leaves the water in a curve.
            .to('[data-mark]', { y, duration: 1.05, ease: 'power2.inOut' }, 0.2)
            .to('[data-mark]', { x, duration: 0.95, ease: 'power3.inOut' }, 0.3)
            .to('[data-mark]', { scale: target.width / mark.offsetWidth, duration: 0.95, ease: 'power2.inOut' }, 0.3)
            .to('[data-mark]', { keyframes: { rotate: [0, -14, 5, 0], ease: 'sine.inOut' }, duration: 0.95 }, 0.3);
        } else {
          outro.to('[data-mark]', { autoAlpha: 0, duration: 0.3 }, 0);
        }
        if (settles) outro.to('[data-sea]', { autoAlpha: 0, duration: 0.45, ease: 'power1.inOut' }, DRAIN + 0.05);
      });
    }, root ?? undefined);

    return () => {
      ctx.revert();
      window.clearTimeout(fallback);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      done = true;
    };
  }, [show]);

  if (!show) return null;

  const words = church.name.split(' ');

  return (
    <div
      ref={rootRef}
      data-loader
      aria-hidden="true"
      onClick={() => setShow(false)}
      className="fixed inset-0 z-[100] cursor-pointer overflow-hidden text-white"
    >
      <div data-sea className="absolute inset-0" style={{ background: SEA }}>
        {/* The surface, out of sight above the screen until the water drains. */}
        <div data-swell className="absolute bottom-[calc(100%-1px)] left-0 h-5 w-full origin-bottom">
          <svg data-wave="far" viewBox="0 0 800 20" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-7 w-[200%]">
            <path d="M0 20V9Q100 -1 200 9T400 9T600 9T800 9V20Z" fill="rgb(140 186 210 / 0.55)" />
          </svg>
          <svg data-wave="near" viewBox="0 0 800 20" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-5 w-[200%]">
            <path d="M0 20V10Q50 0 100 10T200 10T300 10T400 10T500 10T600 10T700 10T800 10V20Z" fill="rgb(76 126 157)" />
            <path
              d="M0 10Q50 0 100 10T200 10T300 10T400 10T500 10T600 10T700 10T800 10"
              fill="none"
              stroke="rgb(190 224 240)"
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
        <div className="absolute inset-0 overflow-hidden">
          {BEAMS.map(([place, width, strength]) => (
            <span
              key={place}
              data-beam
              className="absolute -top-[10%] h-[95%] origin-top blur-md"
              style={{
                left: `${place}%`,
                width,
                background: `linear-gradient(to bottom, rgb(200 232 246 / ${strength}), transparent)`,
              }}
            />
          ))}
          {BUBBLES.map(([place, size]) => (
            <span
              key={place}
              data-bubble
              className="invisible absolute top-full rounded-full border border-white/50 bg-white/10"
              style={{ left: `${place}%`, width: size, height: size }}
            />
          ))}
          {TRAIL.map(([side, size]) => (
            <span
              key={side}
              data-trail
              className="invisible absolute left-1/2 top-[42%] rounded-full border border-white/60 bg-white/15"
              style={{ width: size, height: size }}
            />
          ))}
        </div>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-[6svh] text-center">
        <div className="relative">
          <span
            data-glow
            className="absolute left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(150_205_230/0.4),transparent)]"
          />
          <div data-mark className="relative h-44 w-44 sm:h-56 sm:w-56">
            <div data-bob className="absolute inset-0">
              <img src={base} alt="" className="absolute inset-0 h-full w-full" />
              <img data-leg src={legLeft} alt="" className="absolute inset-0 h-full w-full origin-[41%_55%]" />
              <img data-leg src={legRight} alt="" className="absolute inset-0 h-full w-full origin-[61%_55%]" />
              <div data-flicker className="absolute inset-0 origin-[51%_53%]">
                <img data-flame src={flame} alt="" className="absolute inset-0 h-full w-full origin-[51%_53%]" />
              </div>
            </div>
          </div>
        </div>

        <div data-text className="relative mt-3 flex flex-col items-center gap-4">
          <span className="text-[clamp(1.9rem,7.6vw,3.5rem)] font-semibold leading-none tracking-[-0.035em]">
            {words.map((word, i) => (
              <Fragment key={word}>
                {i > 0 && ' '}
                <span className="inline-block overflow-hidden pb-[0.18em] align-bottom">
                  <span data-word className="inline-block">
                    {word}
                  </span>
                </span>
              </Fragment>
            ))}
          </span>
          <span data-city className="relative isolate px-2.5 py-1 text-lg font-medium leading-none text-foreground md:text-2xl">
            <span className="absolute inset-0 -z-10">
              <Brush />
            </span>
            {church.city}
          </span>
        </div>
      </div>

      {DROPS.map(([side, , size]) => (
        <span
          key={side}
          data-drop
          className="invisible absolute rounded-full bg-[rgb(112_164_194)]"
          style={{ width: size, height: size }}
        />
      ))}

      <span data-skip className="absolute inset-x-0 bottom-6 text-center text-sm text-white/75">Tap to skip</span>
    </div>
  );
};

export default LoadingScreen;
