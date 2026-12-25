import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
// The church logo cut into layers on one canvas, so its parts can move on their own.
import base from '@/assets/logo/base.png';
import flame from '@/assets/logo/flame.png';
import legLeft from '@/assets/logo/leg-left.png';
import legRight from '@/assets/logo/leg-right.png';
import { church } from '@/content/church';

// Longest the screen can stay up, even if the page or GSAP stalls.
const MAX_MS = 6500;
export const LOADER_SEEN_KEY = 'nmf-loader-seen';

// Sparks above the flame: sideways drift in pixels, size in pixels, delay in seconds.
const EMBERS = [
  [-34, 7, 0], [22, 5, 0.25], [-12, 4, 0.5], [38, 6, 0.7], [-46, 4, 0.9], [8, 7, 1.1], [-24, 5, 1.35], [48, 4, 1.55],
];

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
      gsap.set('[data-base], [data-edge]', { scale: 0, rotate: -144 });
      gsap.set('[data-leg], [data-flame], [data-bloom], [data-ember], [data-city]', { autoAlpha: 0 });
      gsap.set('[data-flame]', { scale: 0 });
      gsap.set('[data-word]', { yPercent: 115 });

      const intro = gsap
        .timeline()
        // 1. The red shape spins into place.
        .to('[data-base], [data-edge]', { scale: 1, rotate: 0, duration: 0.8, ease: 'back.out(1.5)' }, 0.1)
        // 2. The two legs step up from below.
        .fromTo(
          '[data-leg]',
          { yPercent: 22, rotate: (i) => (i === 0 ? 28 : -28) },
          { autoAlpha: 1, yPercent: 0, rotate: 0, duration: 0.55, ease: 'back.out(2)', stagger: 0.1 },
          0.6,
        )
        // 3. The flame catches, and light spreads from it.
        .to('[data-flame]', { autoAlpha: 1, scale: 1, duration: 1, ease: 'elastic.out(1, 0.45)' }, 1)
        .fromTo('[data-bloom]', { scale: 0.2 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'power3.out' }, 1)
        // 4. The name and city.
        .to('[data-word]', { yPercent: 0, duration: 0.55, ease: 'back.out(1.7)', stagger: 0.09 }, 1.25)
        .to('[data-city]', { autoAlpha: 1, duration: 0.4 }, 1.7)
        // Brisk, so visitors are not kept from the page.
        .timeScale(1.5);

      // The flame keeps flickering, and sparks keep rising from it.
      const flicker = gsap.to('[data-flicker]', {
        scaleY: 'random(0.95, 1.1)',
        scaleX: 'random(0.94, 1.05)',
        skewX: 'random(-4, 4)',
        duration: 0.13,
        repeat: -1,
        repeatRefresh: true,
        delay: 1.2,
      });
      const sparks = gsap.utils.toArray<HTMLElement>('[data-ember]').map((ember, i) => {
        const [drift, , delay] = EMBERS[i];
        return gsap.fromTo(
          ember,
          { x: drift * 0.3, y: 0, autoAlpha: 1, scale: 1 },
          { x: drift, y: -130, autoAlpha: 0, scale: 0.3, duration: 1.3, ease: 'power1.out', repeat: -1, delay: 1.15 + delay, immediateRender: false },
        );
      });

      // 5. Once the page has loaded, the logo flies to its place in the header
      //    while the red fades to show the site.
      Promise.all([pageLoaded(), new Promise((r) => intro.eventCallback('onComplete', r))]).then(
        () => {
          if (done) return;
          const mark = root?.querySelector('[data-mark]')?.getBoundingClientRect();
          const target = document.querySelector('header img')?.getBoundingClientRect();
          const outro = gsap.timeline({ delay: 0.2, onComplete: close });
          outro
            .add(() => {
              flicker.kill();
              gsap.set('[data-flicker]', { scale: 1, skewX: 0 });
              sparks.forEach((spark) => spark.kill());
            })
            .to('[data-text], [data-bloom], [data-ember], [data-edge], [data-skip]', { autoAlpha: 0, duration: 0.25 });
          if (mark?.width && target?.width) {
            outro
              .to(
                '[data-mark]',
                {
                  x: target.left + target.width / 2 - (mark.left + mark.width / 2),
                  y: target.top + target.height / 2 - (mark.top + mark.height / 2),
                  scale: target.width / mark.width,
                  duration: 0.8,
                  ease: 'power3.inOut',
                },
                '<',
              )
              .to('[data-backdrop]', { autoAlpha: 0, duration: 0.55, ease: 'power1.inOut' }, '<0.2');
          } else {
            outro.to(root, { autoAlpha: 0, duration: 0.5 }, '<');
          }
        },
      );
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
      <div data-backdrop className="bg-hero absolute inset-0" />

      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <div className="relative">
          <span
            data-bloom
            className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(255,170,90,0.5),transparent)]"
          />
          <div data-mark className="relative h-48 w-48 sm:h-60 sm:w-60">
            {/* A thin white edge so the red logo stands out on the red screen. */}
            <img
              data-edge
              src={base}
              alt=""
              className="absolute inset-0 h-full w-full [filter:drop-shadow(2px_0_0_white)_drop-shadow(-2px_0_0_white)_drop-shadow(0_2px_0_white)_drop-shadow(0_-2px_0_white)]"
            />
            <img data-base src={base} alt="" className="absolute inset-0 h-full w-full" />
            <img data-leg src={legLeft} alt="" className="absolute inset-0 h-full w-full origin-[41%_55%]" />
            <img data-leg src={legRight} alt="" className="absolute inset-0 h-full w-full origin-[61%_55%]" />
            <div data-flicker className="absolute inset-0 origin-[51%_53%]">
              <img data-flame src={flame} alt="" className="absolute inset-0 h-full w-full origin-[51%_53%]" />
            </div>
          </div>
          {EMBERS.map(([, size], i) => (
            <span
              key={i}
              data-ember
              className="invisible absolute left-1/2 top-[22%] rounded-full bg-[#ffc46b] shadow-[0_0_10px_2px_rgba(255,150,60,0.8)]"
              style={{ width: size, height: size, marginLeft: -size / 2 }}
            />
          ))}
        </div>

        <div data-text className="relative flex flex-col items-center gap-3">
          <span className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {words.map((word, i) => (
              <Fragment key={word}>
                {i > 0 && ' '}
                <span className="inline-block overflow-hidden pb-1 align-bottom">
                  <span data-word className="inline-block">
                    {word}
                  </span>
                </span>
              </Fragment>
            ))}
          </span>
          <span data-city className="text-sm uppercase tracking-[0.3em] text-white/75">
            {church.city}
          </span>
        </div>
      </div>

      <span data-skip className="absolute inset-x-0 bottom-6 text-center text-xs text-white/60">Tap to skip</span>
    </div>
  );
};

export default LoadingScreen;
