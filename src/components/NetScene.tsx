import { Component, Fragment, lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Brush from '@/components/Brush';
import { church, type Verse } from '@/content/church';
import { atRest, ride, underHull, type Surface } from '@/lib/afloat';
import { drawCatch, drawNet, drawSpray, LAND, netAt, RELEASE, START } from '@/lib/cast-net';
import type { Earth } from '@/lib/earth';
import { drawFisherman, drawGrip, haulAt, mixPose, palmsAt, poseAt } from '@/lib/fisherman';
import { glance } from '@/lib/glance';
import { drawFleet } from '@/lib/fleet';
import { drawFromAbove } from '@/lib/from-above';
import { asOne } from '@/lib/ink';
import { column, mainPill, pill, softPill } from '@/lib/pill';
import { between, cameraAt, paced, EARTH } from '@/lib/voyage';

// The water is heavy, so its code only loads when the scene is near the screen.
const WaterTank = lazy(() => import('@/components/WaterTank'));

// Height of the water, as a share of the scene.
const WATER = 0.38;
// With nothing floating in it the tank settles lower than it is asked to, so ask for more.
const TANK_LEVEL = 42.4;
// The boat picture's own width and height, and the line it floats on as a share of its height.
const BOAT = { width: 1200, height: 819 };
const WATERLINE = 0.845;
// Where the hull enters and leaves the water, as shares of the picture's width.
const HULL = { from: 0.1, to: 0.9 };
// Points along the water's surface that are read each frame.
const SURFACE = Array.from({ length: 49 }, (_, i) => i / 48);
// Seconds from the start of the swing until the net touches the water.
const THROW = 1.7;

// The share of the scroll that the throw takes; the climb to the whole Earth takes the rest.
const THROW_SHARE = 0.23;

// When the words over the sea come and go, and when each part of the mission joins, as shares of the climb.
const WORDS = { company: [0.13, 0.385], mission: [0.41, 0.7] } as const;
const MISSION_STEPS = [0.43, 0.505, 0.58];

// Where the net comes down (shares of the width).
const NET_X = { wide: 0.33, phone: 0.31 };

// The water is there from the start, rather than pouring in.
const FILLED = { animate: false };

const clamp = (n: number) => Math.min(1, Math.max(0, n));

// If the water cannot load or run, the rest of the scene still shows.
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError = () => ({ failed: true });
  render = () => (this.state.failed ? null : this.props.children);
}

// Reports that the water next to it has loaded.
const Loaded = ({ onLoad }: { onLoad: () => void }) => {
  useEffect(onLoad, [onLoad]);
  return null;
};

const Source = ({ verse, style }: { verse: Verse; style?: CSSProperties }) => (
  <cite className="mt-2 block text-base font-normal not-italic leading-snug tracking-normal" style={style}>
    {verse.reference} {verse.version}
  </cite>
);

const VerseText = ({ verse }: { verse: Verse }) => (
  <>
    “{verse.text}” <Source verse={verse} />
  </>
);

const canFly = () => 'WebGL2RenderingContext' in window;

const prefersStill = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

// The opening of the home page, and the church's name as a picture: a fisherman throws a net
// over the water as the visitor scrolls. The name and the Sunday invitation stand in the clear
// sky first; they make way for the net, and the verse about fishers for men takes their place. The scene stays on
// screen while the page scrolls past it, and the hills and the boat move at different speeds.
// With the fish caught, the view pulls back over the open sea, climbs to a bird's-eye view, and
// goes on until the whole Earth is in sight with the net cast over it. Other people, young
// and old, fish around him, and a verse and the church's mission come up over the sea on the way.
// The church's tagline and the last verse wait above the Earth.
// Visitors who ask for less motion get one still screen with the net open on the water, and
// the tagline below it.
const NetScene = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const boatRef = useRef<HTMLImageElement>(null);
  const netRef = useRef<HTMLCanvasElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const callRef = useRef<HTMLParagraphElement>(null);
  const waterRef = useRef<HTMLDivElement>(null);
  const earthRef = useRef<HTMLCanvasElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const skipRef = useRef<HTMLAnchorElement>(null);
  const [still] = useState(prefersStill);
  // Whether the view can climb to the Earth on this device.
  const [flies, setFlies] = useState(() => !still && canFly());
  const splash = useRef<((x: number, width: number, force?: number) => void) | null>(null);
  const surfaceRef = useRef<((xs: number[]) => number[]) | null>(null);
  const [near, setNear] = useState(false);
  const [filled, setFilled] = useState(false);
  const onWater = useCallback(() => setFilled(true), []);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const boat = boatRef.current;
    const canvas = netRef.current;
    const water = waterRef.current;
    const globe = earthRef.current;
    if (!section || !stage || !boat || !canvas || !water || !window.IntersectionObserver) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const layers = [...stage.querySelectorAll<HTMLElement>('[data-depth]')];
    const color = getComputedStyle(stage).color;
    let frame = 0;
    let earth: Earth | null = null;
    let gone = false;
    // How far the view has climbed: 0 beside the boat, 1 with the whole Earth in sight.
    let climbed = 0;
    // The same as a share of the scroll, which the words follow.
    let way = 0;
    const words = [...stage.querySelectorAll<HTMLElement>('[data-words]')];
    const shades = [...stage.querySelectorAll<HTMLElement>('[data-shade]')];
    const steps = [...stage.querySelectorAll<HTMLElement>('[data-step]')];
    let shown = -1;
    let last = 0;
    let float = atRest();
    // The water's height where the net lies, which follows the waves gently.
    let netRise = 0;
    // The weights at the foot of the gathered net swing below his hand.
    let weights: { x: number; y: number; oldX: number; oldY: number } | null = null;
    let hang = { x: 0, y: 0 };
    let landed = -Infinity;
    // Once the view leaves he hauls like the others: how far into it he is, and the rounds so far.
    let hauling = 0;
    let rounds = 0;

    const draw = (now: number) => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const box = section.getBoundingClientRect();
      const seen = Math.min(height, document.documentElement.clientHeight);
      const wordsEnd = endRef.current ? endRef.current.getBoundingClientRect().bottom - stage.getBoundingClientRect().top : undefined;
      const room = box.height - height;
      // 0 when the scene locks to the screen, 1 when it lets go; a little below 0 on the way in.
      const passed = room > 1 ? -box.top / room : 0;
      const share = flies ? THROW_SHARE : 1;
      const scrolled = passed / share;
      const goal = still ? LAND : clamp(scrolled * 1.12);
      const step = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const before = shown;
      const inAir = shown > START && shown < LAND;
      if (shown < 0 || still) {
        shown = goal;
      } else if (goal > START && (inAir || (shown <= START && goal - shown < 0.02))) {
        // Once he swings, the throw plays out at its own speed, wherever the scroll stops.
        shown = Math.min(LAND, Math.max(shown, START) + ((LAND - START) / THROW) * step);
      } else {
        // Otherwise follow the scroll smoothly, so a mouse wheel's jumps don't show.
        const next = shown + (goal - shown) * (1 - Math.exp(-step * 7));
        shown = shown <= START ? Math.min(next, START + 0.001) : goal > START ? Math.max(next, LAND) : next;
      }

      // The climb waits for the catch, and the catch waits for the way back down.
      const top = flies && earth ? clamp((passed - share) / (1 - share) / 0.94) : 0;
      if (way > 0.0005 && goal < 1 && !still) shown = Math.max(shown, 0.97);
      way += ((shown > 0.96 ? top : 0) - way) * (1 - Math.exp(-step * 5));
      if (way < 0.0005) way = 0;
      const wide = width >= 768;
      climbed = paced(way, wide);

      // Words over the sea, on a shade that keeps them easy to read.
      let quiet: Parameters<typeof drawFleet>[1]['quiet'] = null;
      for (const word of words) {
        const [from, to] = WORDS[word.dataset.words as keyof typeof WORDS];
        const up = between(way, from, from + 0.025);
        const amount = up * (1 - between(way, to - 0.02, to));
        word.style.opacity = amount.toFixed(3);
        const shade = shades.find((other) => other.dataset.shade === word.dataset.words);
        if (shade) shade.style.opacity = amount.toFixed(3);
        word.style.visibility = amount > 0 ? '' : 'hidden';
        word.style.transform = `translate3d(0, ${((1 - up) * 20).toFixed(1)}px, 0)`;
        if (amount > 0) {
          const spot = word.getBoundingClientRect();
          quiet = { left: spot.left - box.left, right: spot.right - box.left, top: spot.top, bottom: spot.bottom, amount: amount * 0.92 };
        }
      }
      steps.forEach((part, i) => {
        const up = between(way, MISSION_STEPS[i], MISSION_STEPS[i] + 0.03);
        // Once read, it steps back for the next one. At the end all of them stand together.
        const next = i + 1 < steps.length ? between(way, MISSION_STEPS[i + 1], MISSION_STEPS[i + 1] + 0.03) : 0;
        const back = next * (1 - between(way, 0.625, 0.65));
        part.style.opacity = (up * (1 - 0.42 * back)).toFixed(3);
        part.style.transform = `translate3d(0, ${((1 - up) * 16).toFixed(1)}px, 0)`;
        const swipe = part.querySelector<HTMLElement>('[data-swipe]');
        const swept = between(way, MISSION_STEPS[i] + 0.01, MISSION_STEPS[i] + 0.04);
        if (swipe) swipe.style.clipPath = `inset(0 ${((1 - swept) * 100).toFixed(1)}% 0 0)`;
      });
      if (skipRef.current) {
        const amount = between(way, 0.01, 0.04) * (1 - between(way, 0.92, 0.95));
        skipRef.current.style.opacity = amount.toFixed(3);
        skipRef.current.style.visibility = amount > 0 ? '' : 'hidden';
      }

      // The words change places before he swings.
      const intro = introRef.current;
      const call = callRef.current;
      if (!still && intro && call) {
        const turn = clamp((scrolled * 1.12) / START);
        const gone = clamp(turn / 0.55);
        intro.style.opacity = (1 - gone).toFixed(3);
        intro.style.visibility = gone === 1 ? 'hidden' : '';
        intro.style.transform = `translate3d(0, ${(-gone * 24).toFixed(1)}px, 0)`;
        // The verse stays while he throws and makes way for the climb.
        call.style.opacity = (1 - between(climbed, 0, 0.035)).toFixed(3);
        // It comes up word by word.
        [...call.children].forEach((word, i, words) => {
          const up = clamp(((turn - 0.5) / 0.5) * (1 + words.length * 0.35) - i * 0.35);
          const eased = 1 - (1 - up) ** 3;
          (word as HTMLElement).style.opacity = eased.toFixed(3);
          (word as HTMLElement).style.transform = `translate3d(0, ${((1 - eased) * 0.45).toFixed(3)}em, 0)`;
        });
      }

      const time = still ? 0 : now / 1000;
      const drift = still ? 0 : Math.min(1, Math.max(-1, scrolled));
      for (const layer of layers) {
        layer.style.transform = `translate3d(0, ${(drift * Number(layer.dataset.depth) * height).toFixed(1)}px, 0)`;
        layer.style.visibility = climbed > 0.25 ? 'hidden' : '';
      }

      const pose = poseAt(shown, time);
      const boatWidth = boat.offsetWidth;
      const scale = boatWidth / BOAT.width;
      const waterY = height * (1 - WATER);

      // The camera leaves the boat. The tank sinks out of the picture and the open sea shows behind it.
      const rest = { x: boat.offsetLeft + boatWidth / 2, y: waterY };
      const camera = cameraAt(climbed, { width, height, seen, words: wordsEnd, boat: { ...rest, length: boatWidth } });
      const away = climbed > 0;
      if (endRef.current && wordsEnd) {
        // The closing words come up as the top of the shrinking globe clears them.
        const globeTop = camera.y - camera.focal * Math.tan(Math.asin(EARTH / (EARTH + camera.distance)));
        endRef.current.style.opacity = (away ? between(globeTop, wordsEnd - seen * 0.03, wordsEnd + seen * 0.024) : 0).toFixed(3);
      }
      const beside = 1 - between(climbed, 0.145, 0.195);
      const size = scale * camera.scale;
      const sunk = height * 1.1 * WATER * between(climbed, 0, 0.12);
      const under = climbed < 0.12;
      water.style.transform = away ? `translate3d(0, ${sunk.toFixed(1)}px, 0)` : '';
      water.style.visibility = under ? '' : 'hidden';
      if (globe) globe.style.visibility = away ? '' : 'hidden';
      if (away) earth?.draw(camera, time, between(climbed, 0.88, 1));

      // The water's surface across the scene, in pixels below its resting line.
      const waves = still ? null : surfaceRef.current?.(SURFACE);
      const surface: Surface = (x) => {
        if (still) return 0;
        if (!waves) return Math.sin(time * 0.95 - x * 0.005) * 4;
        const s = clamp(x / width) * (waves.length - 1);
        const i = Math.min(waves.length - 2, Math.floor(s));
        return height * (WATER - waves[i] - (waves[i + 1] - waves[i]) * (s - i));
      };
      const bow = boat.offsetLeft + boatWidth * HULL.from;
      const stern = boat.offsetLeft + boatWidth * HULL.to;

      // The boat tips under his weight, and the throw kicks it back and pushes the water.
      const lean = 1 + pose.hipX * 0.07;
      if (still || before < 0) {
        float = atRest(lean);
      } else {
        if (before < RELEASE && shown >= RELEASE) {
          float.tiltSpeed += 9;
          splash.current?.((bow + stern) / 2 / width, (stern - bow) / width, 0.3);
        }
        float = ride(float, underHull(surface, bow, stern), lean, step);
      }
      // From the boat picture to the screen: it turns about the point it floats on.
      const pivot = { x: camera.x + float.slide * camera.scale, y: camera.y + float.rise * camera.scale };
      boat.style.transform = `translate3d(${(pivot.x - rest.x).toFixed(2)}px, ${(pivot.y - rest.y).toFixed(2)}px, 0) rotate(${float.tilt.toFixed(3)}deg) scale(${camera.scale.toFixed(5)})`;
      boat.style.opacity = beside.toFixed(3);
      // Once the view moves he is drawn on the canvas, in front of the boats behind him.
      const drawn = away && boat.complete && boat.naturalWidth > 0;
      boat.style.visibility = beside > 0 && !drawn ? '' : 'hidden';

      const ratio = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (away) {
        drawFleet(ctx, {
          camera, width, height, time, ratio, quiet,
          picture: boat,
          // They come up once the verse has gone.
          shown: between(climbed, 0.035, 0.07),
          side: beside,
          gathered: between(way, MISSION_STEPS[1] - 0.01, MISSION_STEPS[1] + 0.09),
        });
      }
      if (climbed > 0.12) {
        ctx.save();
        ctx.globalAlpha = 1 - beside;
        drawFromAbove(ctx, { camera, climbed, width, height, time, places: church.places });
        ctx.restore();
      }
      if (beside <= 0) return;

      const angle = (float.tilt * Math.PI) / 180;
      const onScreen = (p: { x: number; y: number }) => {
        const dx = (p.x - BOAT.width / 2) * size;
        const dy = (p.y - BOAT.height * WATERLINE) * size;
        return { x: pivot.x + dx * Math.cos(angle) - dy * Math.sin(angle), y: pivot.y + dx * Math.sin(angle) + dy * Math.cos(angle) };
      };
      const inBoat = (paint: (ctx: CanvasRenderingContext2D) => void) => {
        ctx.save();
        ctx.translate(pivot.x, pivot.y);
        ctx.rotate(angle);
        ctx.scale(size, size);
        ctx.translate(-BOAT.width / 2, -BOAT.height * WATERLINE);
        paint(ctx);
        ctx.restore();
      };
      // The part of the scene above the water, or below it, following the waves. As the tank
      // sinks, the open sea covers whatever was hanging in it.
      const clipAt = (edge: number) => {
        const level = edge ? waterY + sunk : camera.y;
        ctx.beginPath();
        ctx.moveTo(0, edge);
        for (const x of SURFACE) ctx.lineTo(x * width, level + surface(x * width));
        ctx.lineTo(width, edge);
        ctx.closePath();
        ctx.clip();
      };

      // Under the water the boat still shows faintly, over its own shadow.
      if (under) {
        ctx.save();
        clipAt(height);
        const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
        shade.addColorStop(0, 'rgba(8, 24, 34, 0.5)');
        shade.addColorStop(1, 'rgba(8, 24, 34, 0)');
        ctx.save();
        ctx.translate(pivot.x, pivot.y);
        ctx.scale(boatWidth * 0.5, boatWidth * 0.11);
        ctx.fillStyle = shade;
        ctx.fillRect(-1, -1, 2, 2);
        ctx.restore();
        if (boat.complete && boat.naturalWidth) {
          ctx.globalAlpha = 0.3;
          inBoat(() => ctx.drawImage(boat, 0, 0, BOAT.width, BOAT.height));
        }
        // Ripples run out from both ends of the hull, stronger when it moves.
        if (!away && !still) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          const stir = Math.min(1, 0.45 + (Math.abs(float.riseSpeed) + Math.abs(float.tiltSpeed) * 2) / 40);
          for (const [end, side] of [[bow, -1], [stern, 1]]) {
            for (let i = 0; i < 3; i++) {
              const age = (time * 0.32 + i / 3) % 1;
              const x = end + float.slide + side * boatWidth * (0.01 + 0.15 * age);
              const half = boatWidth * 0.035 * (1 - age * 0.5);
              const y = (at: number) => waterY + surface(at) + 5 + age * 9;
              ctx.globalAlpha = Math.sin(Math.PI * age) * 0.6 * stir;
              ctx.beginPath();
              ctx.moveTo(x - half, y(x - half));
              ctx.quadraticCurveTo(x, y(x) + 3, x + half, y(x + half));
              ctx.stroke();
            }
          }
        }
        ctx.restore();
      }

      const palms = palmsAt(pose);
      const hand = onScreen(palms.far);

      const radius = (wide ? Math.min(width * 0.2, height * 0.42) : width * 0.3) * camera.scale;
      const landing = width * (wide ? NET_X.wide : NET_X.phone);
      const lift = underHull(surface, landing - radius, landing + radius).height;
      netRise = still ? 0 : netRise + (lift - netRise) * (1 - Math.exp(-step * 6));
      const target = { x: landing, y: camera.y + netRise * camera.scale };
      // Dark against the sky, white under the water.
      const haulX = pivot.x - boatWidth * camera.scale * 0.5 + radius * 0.2;

      // Until he lets go, the gathered net swings from his hand.
      if (shown < RELEASE || before < 0) {
        const length = Math.min(radius * 0.95, (target.y - hand.y) * 0.72);
        weights ??= { x: hand.x, y: hand.y + length, oldX: hand.x, oldY: hand.y + length };
        const { x, y } = weights;
        const pull = step * step * 9 * length;
        const next = { x: x + (x - weights.oldX) * 0.97, y: y + (y - weights.oldY) * 0.97 + pull };
        const far = Math.hypot(next.x - hand.x, next.y - hand.y) || 1;
        hang = { x: ((next.x - hand.x) / far) * length, y: ((next.y - hand.y) / far) * length };
        weights = { x: hand.x + hang.x, y: hand.y + hang.y, oldX: x, oldY: y };
      } else {
        weights = null;
      }
      const shot = { t: shown, hand, target, haulX, radius, depth: height * WATER * 0.62 * camera.scale, time, hang };
      // He starts with the far hand on a fresh hold, as he already stands.
      hauling = clamp(hauling + (away && !still ? step : -step) / 0.7);
      rounds = hauling > 0 ? rounds + step / 3.2 : 0.1;
      let figure = pose;
      let rope: { x: number; y: number }[] = [];
      if (hauling > 0) {
        const { crown } = netAt(shot);
        const dx = (crown.x - pivot.x) / size;
        const dy = (crown.y - pivot.y) / size;
        const from = {
          x: BOAT.width / 2 + dx * Math.cos(angle) + dy * Math.sin(angle),
          y: BOAT.height * WATERLINE + dy * Math.cos(angle) - dx * Math.sin(angle),
        };
        const haul = haulAt(rounds, from);
        const k = hauling * hauling * (3 - 2 * hauling);
        const mixed = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
        // He looks up at the visitor now and then as he works.
        figure = mixPose(pose, { ...haul.pose, face: still ? 0 : glance(time, 0.37) }, k);
        const front = mixed(palms.far, haul.rope[0]);
        // As far as the water, where the net hangs from it.
        const dip = (BOAT.height * WATERLINE - front.y) / (from.y - front.y);
        rope = [{ x: front.x + (from.x - front.x) * dip, y: BOAT.height * WATERLINE }, front, mixed(palms.near, haul.rope[1])];
      }
      const reach = boatWidth * camera.scale;
      inBoat(() =>
        asOne(ctx, beside, ratio, { left: pivot.x - reach, right: pivot.x + reach, top: pivot.y - reach, bottom: pivot.y + reach * 0.4 }, (on) => {
          if (drawn) on.drawImage(boat, 0, 0, BOAT.width, BOAT.height);
          drawFisherman(on, figure, size);
          if (!rope.length) return;
          on.strokeStyle = color;
          on.lineWidth = Math.max(4, 1.2 / size);
          on.beginPath();
          for (const { x, y } of rope) on.lineTo(x, y);
          on.stroke();
          drawGrip(on, figure, size);
        }),
      );
      if (beside < 1) return;
      for (const [edge, ink] of [[0, color], [height, '#ffffff']] as const) {
        ctx.save();
        clipAt(edge);
        // His rope is drawn with him while he hauls.
        if (!edge && rope.length) {
          ctx.restore();
          continue;
        }
        if (edge) drawCatch(ctx, shot, color);
        drawNet(ctx, shot, ink);
        ctx.restore();
      }

      // The rope runs through both hands.
      if (shown >= LAND && !rope.length) {
        const near = onScreen(palms.near);
        ctx.strokeStyle = color;
        ctx.lineWidth = wide ? 1.9 : 1.4;
        ctx.beginPath();
        ctx.moveTo(hand.x, hand.y);
        ctx.lineTo(near.x, near.y);
        ctx.stroke();
      }
      if (!rope.length) inBoat(() => drawGrip(ctx, pose, scale));

      if (!still && before >= 0 && before < LAND && shown >= LAND) {
        splash.current?.(target.x / width, (radius * 2) / width);
        landed = now;
      }
      if (!still) drawSpray(ctx, shot, (now - landed) / 1000, '#5f93b1');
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
        if (!flies || !globe) return;
        import('@/lib/earth')
          .then(({ createEarth }) => createEarth(globe))
          .then((made) => (gone ? made.stop() : (earth = made)))
          // Without it the page simply goes on after the throw.
          .catch(() => gone || setFlies(false));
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
      gone = true;
      earth?.stop();
      cancelAnimationFrame(frame);
      loader.disconnect();
      viewer.disconnect();
      boat.removeEventListener('load', onResize);
      window.removeEventListener('resize', onResize);
    };
  }, [still, flies]);

  const [sunday] = church.services;
  // On a phone the water is drawn small, so its fish are drawn bigger.
  const fishSize = window.innerWidth < 768 ? 1.6 : 1;
  const wordsClass = 'absolute left-5 top-[calc(clamp(5.5rem,12svh,8rem)+5.5svh)] w-[min(24rem,100%-2.5rem)] md:left-8 md:w-[min(28rem,42%)]';
  const verseClass = 'text-[clamp(1.75rem,min(3.8vw,6.6svh),3.4rem)] font-semibold leading-[1.08] tracking-[-0.03em]';
  const taglineClass = 'max-w-[11em] text-[clamp(2.25rem,min(5vw,8.5svh),4.5rem)] font-semibold leading-[1.05] tracking-[-0.03em]';

  return (
    <>
      <section ref={sectionRef} className={still ? undefined : `relative ${flies ? 'h-[calc(max(280svh,100rem)+600svh)]' : 'h-[max(280svh,100rem)]'}`}>
        {/* lvh: as tall as the screen once a phone hides its address bar, or the page would show below it. */}
        <div ref={stageRef} className={`${still ? 'relative' : 'sticky top-0'} h-[100lvh] min-h-[46rem] md:min-h-[38rem] overflow-hidden`}>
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

          {/* Stands in for the water, and fades once the real water has loaded. */}
          <div
            aria-hidden
            className={`absolute inset-x-0 bottom-0 bg-gradient-to-b from-[#4b7f9e] to-[#1e333f] transition-opacity duration-700 ${filled ? 'opacity-0' : ''}`}
            data-water
            style={{ height: `${WATER * 100}%` }}
          />

          {/* The open sea and the Earth, once the view leaves the boat. */}
          {flies && <canvas ref={earthRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" style={{ visibility: 'hidden' }} />}

          {/* Behind the water, so the hull sits in it. */}
          <img
            ref={boatRef}
            src="/photos/scene/boat.webp"
            alt="A fisherman standing in a small outrigger boat, throwing a net"
            width={BOAT.width}
            height={BOAT.height}
            className="absolute right-[-12%] h-auto w-[58vw] max-w-none md:right-[4%] md:w-[min(40vw,66svh)]"
            style={{ top: `${(1 - WATER) * 100}%`, translate: `0 -${WATERLINE * 100}%`, transformOrigin: `50% ${WATERLINE * 100}%` }}
          />

          <div ref={waterRef} aria-hidden className="absolute inset-0">
            {near && (
              <Quiet>
                <Suspense fallback={null}>
                  <WaterTank
                    digits=""
                    background="transparent"
                    waterColor="#4b7f9e"
                    waterLevel={TANK_LEVEL}
                    life={{ fish: 14, fishSize, crabs: 2, kelp: 6 }}
                    interaction={{ scroll: false }}
                    entrance={FILLED}
                    splashRef={splash}
                    surfaceRef={surfaceRef}
                    style={{ aspectRatio: 'auto' }}
                  />
                  <Loaded onLoad={onWater} />
                </Suspense>
              </Quiet>
            )}
          </div>
          <canvas ref={netRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />

          {flies && (
            <>
              {/* These darken the sea behind the words, so they stay easy to read. */}
              <div
                aria-hidden
                data-shade="company"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(18_50_70/0.88),rgb(18_50_70/0.68)_34%,transparent_58%)]"
                style={{ opacity: 0 }}
              />
              <div
                aria-hidden
                data-shade="mission"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(18_50_70/0.85),rgb(18_50_70/0.62)_46%,transparent_68%)] md:bg-[linear-gradient(to_right,rgb(18_50_70/0.85),rgb(18_50_70/0.55)_34%,transparent_60%)]"
                style={{ opacity: 0 }}
              />
              <div className="pointer-events-none absolute inset-x-0 top-0 text-white">
                <div className={`${column} relative`}>
                  <div data-words="company" className={`${wordsClass} md:top-[calc(clamp(5.5rem,12svh,8rem)+4.4svh)]`} style={{ opacity: 0 }}>
                    <p className="whitespace-nowrap text-[clamp(2.25rem,min(4.6vw,8svh),4rem)] font-semibold leading-[1.02] tracking-[-0.03em]">{church.notAlone}</p>
                    <p className="mt-4 text-xl leading-snug md:text-2xl">
                      <VerseText verse={church.verses.company} />
                    </p>
                  </div>
                  <div data-words="mission" className={`${wordsClass} md:top-[max(7rem,24svh)]`} style={{ opacity: 0 }}>
                    <p className="text-xl md:text-2xl">Our mission</p>
                    <ul className="mt-4 space-y-4 md:mt-6 md:space-y-6">
                      {church.mission.map(({ heading, short }) => (
                        <li key={heading} data-step style={{ opacity: 0 }}>
                          <p className="relative w-fit text-[clamp(2.25rem,min(5.2vw,8.4svh),4.5rem)] font-semibold leading-none tracking-[-0.03em]">
                            {heading}
                            {/* A brush of straw colour sweeps over the word and turns its letters dark. */}
                            <span
                              aria-hidden
                              data-swipe
                              className="absolute -bottom-[0.17em] -left-[0.16em] -right-[0.2em] -top-[0.02em]"
                              style={{ clipPath: 'inset(0 100% 0 0)' }}
                            >
                              <Brush />
                              <span className="absolute left-[0.16em] top-[0.02em] text-foreground">{heading}</span>
                            </span>
                          </p>
                          <p className="mt-[clamp(0.5rem,1.6svh,1rem)] text-base leading-snug md:text-xl">{short}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              <a
                ref={skipRef}
                href="#services"
                className={`${pill} absolute left-1/2 top-[calc(100svh-4.5rem)] h-11 -translate-x-1/2 bg-white/90 px-5 text-sm text-foreground hover:bg-white`}
                style={{ opacity: 0, visibility: 'hidden' }}
              >
                Skip to service times
              </a>
            </>
          )}

          {/* Above the water, which takes clicks and drags. */}
          <div className="pointer-events-none absolute inset-x-0 top-[clamp(5.5rem,12svh,8rem)]">
            <div ref={introRef} className={column}>
              <h1 className="text-[clamp(3.1rem,min(8.2vw,12svh),7.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
                Net Missions <span className="block">Fellowship</span>
              </h1>
              <p className="mt-4 max-w-[17em] text-lg leading-snug text-foreground/80 md:mt-5 md:max-w-none md:text-xl">
                Join us {sunday.day} at {sunday.time} in Greenvalley, {church.city}.
              </p>
              <div className="pointer-events-auto mt-5 flex w-fit gap-2.5 md:mt-6">
                <a className={`${mainPill} h-12 px-5 sm:px-7`} href={church.directionsUrl} target="_blank" rel="noreferrer">
                  Get directions
                </a>
                <a className={`${softPill} h-12 px-5 sm:px-7`} href="#services">
                  Service times
                </a>
              </div>
            </div>
            {!still && (
              <div className="absolute inset-x-0 top-0">
                <div className={column}>
                  {/* Lower than the title, with air under the menu, but clear of the net as it flies:
                      on a wide, short screen the net comes higher, so there it stays up. */}
                  <p ref={callRef} className={`mt-[5.5svh] max-w-[13em] md:mt-[clamp(0px,18svh-8.7vw,4.4svh)] ${verseClass}`}>
                    {`“${church.verses.call.text}”`.split(' ').map((word, i) => (
                      <Fragment key={i}>
                        <span className="inline-block" style={{ opacity: 0 }}>
                          {word}
                        </span>{' '}
                      </Fragment>
                    ))}
                    <Source verse={church.verses.call} style={{ opacity: 0 }} />
                  </p>
                </div>
              </div>
            )}
            {flies && (
              <div className="absolute inset-x-0 top-0">
                {/* The globe takes the room that is left below these. */}
                <div ref={endRef} className={`${column} pt-[clamp(0px,20svh-7.4rem,5.5svh)] text-center md:pt-[3.4svh]`} style={{ opacity: 0 }}>
                  <h2 className="text-balance text-[clamp(2.25rem,min(8vw,6svh),4rem)] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[clamp(2.25rem,min(4.2vw,8svh),3.9rem)]">
                    {church.tagline}
                  </h2>
                  <p className="mt-[clamp(0.75rem,2svh,1.25rem)] text-balance text-[clamp(1.375rem,min(2.4vw,4.4svh),2.25rem)] leading-[1.2] tracking-[-0.015em]">
                    <VerseText verse={church.verses.send} />
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      {/* Without the climb, its words stand below the scene. */}
      {!flies && (
        <div className={`${column} pt-20`}>
          <h2 className={taglineClass}>{church.tagline}</h2>
          <p className="mt-12 text-3xl font-semibold tracking-[-0.025em]">{church.notAlone}</p>
          <div className="mt-6 grid gap-8 text-xl leading-snug md:grid-cols-3">
            {Object.values(church.verses).map((verse) => (
              <p key={verse.reference}>
                <VerseText verse={verse} />
              </p>
            ))}
          </div>
          <h2 className="mt-16 text-3xl font-semibold tracking-[-0.025em]">Our mission</h2>
          <ul className="mt-6 grid gap-8 text-xl leading-snug md:grid-cols-3">
            {church.mission.map(({ heading, short }) => (
              <li key={heading}>
                <span className="font-semibold">{heading}.</span> {short}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
};

export default NetScene;
