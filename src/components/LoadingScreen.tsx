import { Fragment, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import logo from '@/assets/net_logo.png';
import { church } from '@/content/church';

// Photos from the church Facebook page, in grid order (the middle one is the group photo).
const PHOTOS = [
  'camp-1',
  'camp-3',
  'camp-2',
  'worship',
  'group',
  'camp-7',
  'camp-5',
  'camp-4',
  'camp-6',
].map((name) => `/photos/loader/${name}.jpg`);

const COLUMNS = 3;
// Longest the screen can stay up, even if the page or GSAP stalls.
const MAX_MS = 6500;
export const LOADER_SEEN_KEY = 'nmf-loader-seen';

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

// An even 3 x 3 grid that fits the screen: wide cells on landscape, square on portrait.
const layoutGrid = (width: number, height: number) => {
  const narrow = width < 640;
  const gap = narrow ? 8 : 14;
  const aspect = width > height ? 4 / 3 : 1;
  const fitWidth = (width - (narrow ? 24 : 96) - gap * 2) / COLUMNS;
  const fitHeight = ((height - 150 - gap * 2) / COLUMNS) * aspect;
  const w = Math.floor(Math.min(fitWidth, fitHeight, 400));
  const h = Math.floor(w / aspect);
  // col and row run -1, 0, 1 from the middle; x and y are the offset from the centre.
  const tiles = PHOTOS.map((src, i) => {
    const col = (i % COLUMNS) - 1;
    const row = Math.floor(i / COLUMNS) - 1;
    return { src, col, row, x: col * (w + gap), y: row * (h + gap) };
  });
  return { w, h, gap, tiles };
};

const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === 'complete') return resolve();
    window.addEventListener('load', () => resolve(), { once: true });
  });

const LoadingScreen = () => {
  const [show, setShow] = useState(() => !alreadySeen() && !prefersReducedMotion());
  const rootRef = useRef<HTMLDivElement>(null);
  // Layout is fixed for the one time the screen shows.
  const grid = useMemo(() => layoutGrid(window.innerWidth, window.innerHeight), []);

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
      const els = gsap.utils.toArray<HTMLElement>('[data-tile]');
      gsap.set('[data-badge]', { scale: 0 });
      gsap.set('[data-word]', { yPercent: 115 });
      gsap.set('[data-city]', { autoAlpha: 0 });

      const { tiles } = grid;

      // 1. Photos slide in from outside into their places in the grid, middle one first.
      const intro = gsap
        .timeline()
        .fromTo(
          els,
          {
            x: (i) => tiles[i].col * window.innerWidth * 0.6,
            y: (i) => tiles[i].row * window.innerHeight * 0.6,
            scale: 0.7,
            autoAlpha: 0,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.9,
            ease: 'expo.out',
            stagger: { each: 0.07, grid: [COLUMNS, COLUMNS], from: 'center' },
          },
        )
        // A slow, shared push-in while the grid is held.
        .to('[data-stage]', { scale: 1.04, duration: 0.8, ease: 'sine.inOut' }, '>-0.2');

      // 2. Once the page has loaded, the photos are pulled into the centre and the logo
      //    bursts out of them; 3. the screen lifts away like a curtain.
      Promise.all([pageLoaded(), new Promise((r) => intro.eventCallback('onComplete', r))]).then(
        () => {
          if (done) return;
          gsap
            .timeline({ onComplete: close })
            .to(els, {
              x: (i) => -tiles[i].x,
              y: (i) => -tiles[i].y,
              scale: 0.1,
              autoAlpha: 0,
              duration: 0.55,
              ease: 'power4.in',
              stagger: { each: 0.03, grid: [COLUMNS, COLUMNS], from: 'edges' },
            })
            .fromTo(
              '[data-badge]',
              { scale: 0, rotate: -120 },
              { scale: 1, rotate: 0, duration: 0.75, ease: 'back.out(2.2)' },
              '-=0.12',
            )
            .fromTo(
              '[data-ring]',
              { scale: 0.5, autoAlpha: 0.8 },
              { scale: 4, autoAlpha: 0, duration: 1, ease: 'power2.out', immediateRender: false },
              '<',
            )
            .to('[data-word]', { yPercent: 0, duration: 0.6, ease: 'power3.out', stagger: 0.08 }, '<0.15')
            .to('[data-city]', { autoAlpha: 1, duration: 0.4 }, '<0.3')
            .to(root, { yPercent: -100, duration: 0.75, ease: 'power3.inOut' }, '+=0.45');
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
  }, [show, grid]);

  if (!show) return null;

  const words = church.name.split(' ');

  return (
    <div
      ref={rootRef}
      data-loader
      aria-hidden="true"
      onClick={() => setShow(false)}
      className="bg-hero fixed inset-0 z-[100] cursor-pointer overflow-hidden rounded-b-[2.5rem] text-white"
    >
      <div data-stage className="absolute inset-0 grid place-items-center">
        <div
          className="grid"
          style={{ gridTemplateColumns: `repeat(${COLUMNS}, ${grid.w}px)`, gap: grid.gap }}
        >
          {grid.tiles.map((tile) => (
            <img
              key={tile.src}
              data-tile
              src={tile.src}
              alt=""
              decoding="async"
              onError={(event) => (event.currentTarget.style.visibility = 'hidden')}
              className="invisible rounded-xl object-cover shadow-xl shadow-black/30 ring-1 ring-white/20 sm:rounded-2xl"
              style={{
                width: grid.w,
                height: grid.h,
                objectPosition: tile.src.endsWith('group.jpg') ? '50% 48%' : undefined,
              }}
            />
          ))}
        </div>
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="relative grid place-items-center">
          <span data-ring className="absolute h-28 w-28 rounded-full border-2 border-white/70 opacity-0" />
          <span
            data-badge
            className="grid h-24 w-24 place-items-center rounded-full bg-white shadow-2xl shadow-black/30 sm:h-28 sm:w-28"
          >
            <img src={logo} alt="" className="h-16 w-16 sm:h-20 sm:w-20" />
          </span>
        </div>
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

      <span className="absolute inset-x-0 bottom-6 text-center text-xs text-white/60">Tap to skip</span>
    </div>
  );
};

export default LoadingScreen;
