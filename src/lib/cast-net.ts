// Draws a round cast net on a canvas for one moment of a throw.
// `t` runs from 0 (the net gathered in his hands) through START (he swings), RELEASE (he lets
// go), the flight, LAND (touching the water) and on to 1 (closed round the fish and pulled
// toward the boat). `hang` is where the gathered net's weights hang, measured from the hand.
import { clamp, mix, smooth, type Point } from '@/lib/ink';

export const START = 0.12;
export const RELEASE = 0.24;
export const LAND = 0.6;

export type Throw = { t: number; hand: Point; target: Point; haulX: number; radius: number; depth: number; time: number; hang?: Point };

const TURN = Math.PI * 2;
// Gathered, the cloth falls in this many folds. A cord runs down each fold and each hollow.
const FOLDS = 6;
const CORDS = FOLDS * 2;

// Where the net is: the middle of its weighted rim, its crown, and how far it has opened.
export const netAt = ({ t, hand, target, haulX, radius, depth, hang }: Omit<Throw, 'time'>) => {
  const fly = clamp((t - RELEASE) / (LAND - RELEASE));
  const after = clamp((t - LAND) / (1 - LAND));
  const sink = smooth(clamp(after * 1.5));
  // Under water the weights draw together, and the net becomes a bag.
  const close = smooth(clamp((after - 0.25) / 0.65));
  const open = smooth(clamp(fly * 1.22));

  const length = Math.min(radius * 0.95, (target.y - hand.y) * 0.72);
  const start = { x: hand.x + (hang?.x ?? 0), y: hand.y + (hang?.y ?? length) };

  // The weights swing out and up, then fly in an arc, and the crown follows them out of the hands.
  // It is fastest as it leaves him, which keeps the opening net clear of his arms.
  const forward = 1 - (1 - fly) ** 1.7;
  const rim = {
    x: mix(mix(start.x, target.x, forward), haulX, smooth(clamp((after - 0.15) / 0.85))),
    y: mix(start.y, target.y, fly) - length * 4.8 * fly ** 1.5 * (1 - fly) + depth * sink,
  };
  const trail = (1 - fly) ** 1.7;
  const crown = {
    x: mix(rim.x, hand.x, mix(mix(0.06, 0.12, close), 1, trail)),
    y: mix(rim.y - mix(radius * mix(0.27, 0.17, sink) + depth * 0.5 * sink, Math.min(radius * 1.05, depth * 0.85), close), hand.y, trail),
  };
  return { rim, crown, open, fly, sink, close };
};

// The cloth at one moment. Every knot is one `ring` (its height on the net, from the crown at 0
// to the rim at 1) met by one `line` (its place round the net, 0 to 1), so each of those is
// worked out once and the knots themselves cost next to nothing.
const clothOf = (shot: Throw) => {
  const net = netAt(shot);
  const { rim, crown, open, fly, sink, close } = net;
  const { radius, time } = shot;
  const loose = 1 - open;
  // The net faces the way it flies, and comes down flat.
  const heading = Math.atan2(crown.x - rim.x, Math.max(rim.y - crown.y, radius * 0.08));
  const tilt = heading * mix((1 - smooth(fly)) * mix(1, 0.55, open), 0.8, close);
  const across = { x: Math.cos(tilt), y: Math.sin(tilt) };
  // The net turns as it opens, as a real one does.
  const spin = 0.3 * smooth(fly);

  const wide = mix(radius * 0.115, radius, open) * mix(1, 0.8, sink);
  // How round the rim looks: we see it from a little above.
  const round = mix(mix(0.2, mix(0.44, 0.17, smooth(fly)), open), 0.2, sink);
  // How full the cloth is between crown and rim: a gathered sleeve, a trumpet, then a dome.
  const full = mix(mix(mix(0.8, 1.15, smooth(clamp(fly * 3))), 0.92, smooth(clamp((fly - 0.33) / 0.6))), 0.72, sink);
  const domed = 0.5 * open;
  const ride = smooth(clamp((fly - 0.8) / 0.2));
  // Flapping fish shake the bag.
  const shake = close ? 0.02 * close * flapping(time) * Math.sin(time * 13) : 0;

  const line = (turn: number) => {
    const angle = (turn + spin) * TURN;
    // The folds are uneven, as cloth is, and stay with the cloth as it turns.
    const crease = Math.cos(turn * TURN * FOLDS + 0.5 * Math.sin(turn * TURN)) * (0.8 + 0.2 * Math.sin(turn * TURN * 2 + 1));
    const sin = Math.sin(angle);
    return {
      cos: Math.cos(angle),
      sin,
      // At the sides we see the folds edge on, so they are calmer there.
      fold: crease * (0.35 + 0.65 * sin * sin),
      hem: crease * sin * sin,
      flutter: Math.sin(angle * 5 + time * 3),
      wave: Math.sin(angle * 3 + time * 1.7),
    };
  };
  const ring = (f: number) => {
    // A bag holds the fish low down, and is drawn tight just above its weights.
    const sack = 0.45 * Math.sin(Math.PI * (0.95 * f) ** 1.3) + 0.075 * f ** 9;
    const tied = 0.45 * Math.sin(Math.PI * Math.min(1, f / 0.97) ** 1.3) + 0.13 * f ** 12;
    const bag = mix(sack, tied, close ** 4);
    const fall = mix(mix(f, f ** 2.1, domed), f, close);
    const stir = radius * f * (Math.sin(time * 1.3 + f * 4) * 0.035 * sink * (1 - 0.6 * close) + Math.sin(time * 1.1 + f * 5) * 0.014 * loose + shake);
    return {
      x: mix(crown.x, rim.x, f) + stir,
      y: mix(crown.y, rim.y, fall),
      size: wide * mix(f ** full, bag, close),
      // Folds: deep while gathered, gone when open, and back where the bag is drawn shut.
      fold: 0.14 * loose * loose + 0.16 * close * f ** 5,
      petal: 0.035 * open * f * f * (1 - sink),
      flutter: 0.018 * open * f * (1 - 0.7 * sink),
      hem: radius * f ** 4 * (0.034 * loose + 0.02 * close),
      wave: radius * f * (0.012 * ride * (1 - sink) + 0.022 * sink * (1 - 0.7 * close)),
    };
  };
  const knot = (r: ReturnType<typeof ring>, l: ReturnType<typeof line>): Point => {
    const size = r.size * (1 + r.fold * l.fold + r.petal * l.fold + r.flutter * l.flutter);
    const x = l.cos * size;
    const y = l.sin * size * round + r.hem * l.hem + r.wave * l.wave;
    return { x: r.x + x * across.x - y * across.y, y: r.y + x * across.y + y * across.x };
  };
  return { ...net, line, ring, knot };
};

// One knot of the net: `turn` goes 0 to 1 round the rim, `f` from the crown (0) to the rim (1).
export const knotAt = (shot: Throw, turn: number, f: number): Point => {
  const { line, ring, knot } = clothOf(shot);
  return knot(ring(f), line(turn));
};

// Adds an ink stroke to the path that swells and thins: `half` is half its width at each point.
const ribbon = (ctx: CanvasRenderingContext2D, line: Point[], half: number[], closed = false) => {
  const n = line.length;
  const side = line.map((p, i) => {
    const a = line[closed ? (i + n - 1) % n : Math.max(0, i - 1)];
    const b = line[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    const long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { x: (-(b.y - a.y) / long) * half[i], y: ((b.x - a.x) / long) * half[i] };
  });
  line.forEach((p, i) => (i ? ctx.lineTo(p.x + side[i].x, p.y + side[i].y) : ctx.moveTo(p.x + side[i].x, p.y + side[i].y)));
  if (closed) ctx.closePath();
  for (let i = n - 1; i >= 0; i--) {
    const [x, y] = [line[i].x - side[i].x, line[i].y - side[i].y];
    if (closed && i === n - 1) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
};

// The catch, back to front: where each fish ends up in the bag (`x` a share of the net's
// half-width at that height, `y` from the crown at 0 to the rim at 1), its size, the way it
// faces and how it lies.
export const CATCH = [
  { x: 0.2, y: 0.5, size: 0.15, face: -1, lie: 0.5 },
  { x: -0.36, y: 0.53, size: 0.17, face: 1, lie: -0.42 },
  { x: 0.5, y: 0.57, size: 0.18, face: -1, lie: 0.3 },
  { x: -0.1, y: 0.58, size: 0.16, face: 1, lie: 0.62 },
  { x: -0.6, y: 0.63, size: 0.18, face: 1, lie: 0.34 },
  { x: 0.58, y: 0.66, size: 0.19, face: -1, lie: -0.3 },
  { x: 0.12, y: 0.66, size: 0.21, face: -1, lie: -0.4 },
  { x: -0.4, y: 0.7, size: 0.21, face: 1, lie: -0.12 },
  { x: 0.36, y: 0.75, size: 0.2, face: -1, lie: -0.14 },
  { x: -0.08, y: 0.77, size: 0.23, face: 1, lie: 0.12 },
  { x: -0.4, y: 0.82, size: 0.18, face: 1, lie: 0.52 },
  { x: 0.3, y: 0.84, size: 0.18, face: -1, lie: -0.24 },
] as const;
const BACKS = ['#7fa5bc', '#9dbccf', '#6d93ad'];

const within = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

// A packed fish lies still, then flaps hard for a moment. Each has its own time for it.
const flapOf = (i: number, time: number) => Math.max(0, Math.sin(time * (0.9 + (i % 5) * 0.13) + i * 2.4)) ** 7;
const flapping = (time: number) => CATCH.reduce((sum, _, i) => sum + flapOf(i, time), 0) / 3;

// What each fish does at this moment. The net comes down over them, so they are inside it all
// along: frightened, they dart from side to side; as it closes they have less and less room;
// and in the bag they lie heaped at the bottom, flapping in turns.
export const catchAt = (shot: Throw) => {
  const { sink, close, ring, line, knot } = clothOf(shot);
  const { time } = shot;
  const middle = { ...line(0), sin: 0, fold: 0, hem: 0, flutter: 0, wave: 0 };
  const loose = 1 - close;
  return CATCH.map(({ x, y, face, lie }, i) => {
    // Bursts of speed, not an even swing.
    const pace = 2.1 + (i % 4) * 0.35;
    const swim = time * pace + i * 2.1 + 0.55 * Math.sin(time * pace * 2 + i);
    const side = within(x * mix(1, 0.75, loose) + 0.4 * loose * Math.sin(swim), -0.8, 0.8);
    const high = within(mix(0.56 + 0.32 * ((i * 0.618) % 1), y, close) + 0.05 * loose * Math.sin(time * 1.6 + i * 1.7), 0.2, 0.9);
    const flap = flapOf(i, time) * close;
    const place = knot(ring(high), { ...middle, cos: side });
    // It faces the way it swims, and turns quickly; heaped, it stays as it lies.
    const heading = Math.tanh(4 * Math.cos(swim));
    const turn = close > 0.75 ? face : heading;
    return {
      x: place.x,
      y: place.y,
      // Edge on, a fish is thin but never gone.
      turn: (turn < 0 ? -1 : 1) * Math.max(0.3, Math.abs(turn)),
      roll: lie * close + 0.22 * loose * Math.sin(time * 2.6 + i * 1.7) + 0.2 * flap * Math.sin(time * 13 + i),
      bend: 0.05 * Math.sin(time * 3 + i) + 0.2 * loose * Math.sin(time * 11 + i * 1.3) + 0.4 * flap * Math.sin(time * 21 + i),
      // Dim in the deep water at first, then clear as the net gathers them.
      show: smooth(clamp((sink - 0.1) / 0.5)) * mix(0.6, 1, close),
    };
  });
};

export const drawCatch = (ctx: CanvasRenderingContext2D, shot: Throw, outline: string) => {
  if (netAt(shot).sink <= 0.1) return;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  catchAt(shot).forEach(({ x, y, turn, roll, bend, show }, i) => {
    // A small net holds slightly bigger fish, so they still read on a phone.
    const s = shot.radius * CATCH[i].size * mix(0.68, 0.52, clamp((shot.radius - 110) / 130));
    ctx.save();
    ctx.globalAlpha = show;
    ctx.translate(x, y);
    ctx.rotate(roll);
    ctx.scale(turn, 1);
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(0.9, s * 0.05);
    // The body bends from behind the head, most of all at the tail.
    const at = (px: number, py: number) => [px * s, (py + bend * 0.44 * Math.max(0, 0.35 - px) ** 2) * s] as const;
    const curve = (a: readonly [number, number], b: readonly [number, number], c: readonly [number, number]) => ctx.bezierCurveTo(...a, ...b, ...c);
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(...at(1, 0));
      curve(at(0.62, -0.44), at(-0.12, -0.46), at(-0.66, -0.07));
      ctx.quadraticCurveTo(...at(-0.9, -0.2), ...at(-1.16, -0.38));
      ctx.quadraticCurveTo(...at(-0.98, 0), ...at(-1.14, 0.36));
      ctx.quadraticCurveTo(...at(-0.88, 0.2), ...at(-0.66, 0.07));
      curve(at(-0.12, 0.46), at(0.62, 0.44), at(1, 0));
      ctx.closePath();
    };
    // The back fin, then the body with a pale belly.
    ctx.fillStyle = BACKS[i % 3];
    ctx.beginPath();
    ctx.moveTo(...at(0.3, -0.32));
    ctx.quadraticCurveTo(...at(-0.02, -0.62), ...at(-0.34, -0.5));
    ctx.lineTo(...at(-0.3, -0.24));
    ctx.fill();
    ctx.stroke();
    body();
    ctx.fill();
    ctx.fillStyle = '#eef4f7';
    ctx.beginPath();
    ctx.moveTo(...at(1, 0));
    ctx.quadraticCurveTo(...at(0.1, -0.06), ...at(-0.66, 0.03));
    curve(at(-0.12, 0.46), at(0.62, 0.44), at(1, 0));
    ctx.fill();
    body();
    ctx.stroke();
    // Gill and eye.
    ctx.beginPath();
    ctx.arc(s * 0.2, 0, s * 0.27, -0.85, 0.85);
    ctx.stroke();
    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.arc(s * 0.68, -s * 0.09, Math.max(0.9, s * 0.07), 0, TURN);
    ctx.fill();
    ctx.restore();
  });
};

// The mesh is drawn in this many depths, from the far side of the net to the near side.
const DEPTHS = 4;

export const drawNet = (ctx: CanvasRenderingContext2D, shot: Throw, color: string) => {
  const { hand, radius, t } = shot;
  const { crown, open, fly, sink, close, line, ring, knot } = clothOf(shot);
  // A small net gets fewer, finer lines, so the mesh does not clog on a phone.
  const small = radius < 170;
  const [count, rows, first] = small ? [24, 14, 0.07] : [48, 24, 0.05];
  // Near the crown there are fewer strands, as in a real net, so it stays light there. These
  // are the rings where the others join in, picked so that each starts from a knot.
  const [second, third] = small ? [2, 7] : [6, 11];
  const weight = mix(0.72, 1, clamp((radius - 110) / 130));

  // Every knot once. The lines stand half a mesh apart, and the meshes grow toward the rim.
  const lines = Array.from({ length: count * 2 }, (_, i) => line(i / (count * 2)));
  // Gathered or closed, the cloth curves most low down, so the meshes spread more evenly.
  const even = 0.35 * (1 - open) + 0.75 * close;
  const rings = Array.from({ length: rows + 1 }, (_, i) => ring(mix(first ** (1 - i / rows), mix(first, 1, i / rows), even)));
  const knots = rings.map((r) => lines.map((l) => knot(r, l)));
  const n = lines.length;
  const near = lines.map((l) => (l.sin + 1) / 2);

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // The cloth itself: a pale veil over all the net covers.
  ctx.fillStyle = '#f4f8fa';
  ctx.globalAlpha = mix(mix(0.36, 0.1, open), 0.06, sink);
  ctx.beginPath();
  for (let i = 2; i <= rows; i += 2) {
    knots[i].forEach((p, k) => (k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
  }
  ctx.moveTo(crown.x, crown.y);
  const flat = { ...line(0), sin: 0, fold: 0, hem: 0, flutter: 0, wave: 0 };
  for (const r of rings) {
    const p = knot(r, { ...flat, cos: 1 });
    ctx.lineTo(p.x, p.y);
  }
  for (const r of [...rings].reverse()) {
    const p = knot(r, { ...flat, cos: -1 });
    ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = color;
  ctx.fillStyle = color;

  // Diamond mesh: strands wind both ways from the crown to the rim, fainter on the far side.
  for (let depth = 0; depth < DEPTHS; depth++) {
    const k = depth / (DEPTHS - 1);
    ctx.lineWidth = mix(0.6, 0.95, k) * weight;
    ctx.globalAlpha = mix(mix(0.12, 0.34, k), mix(0.24, 0.6, k), open);
    ctx.beginPath();
    for (const way of [1, -1]) {
      for (let strand = 0; strand < n; strand += 2) {
        let drawing = false;
        const start = strand % 8 === 0 ? 0 : strand % 4 === 0 ? second : third;
        for (let i = start; i < rows; i++) {
          const a = (strand + way * i + n * 2) % n;
          const b = (a + way + n) % n;
          if (Math.min(DEPTHS - 1, Math.floor(((near[a] + near[b]) / 2) * DEPTHS)) !== depth) {
            drawing = false;
            continue;
          }
          if (!drawing) ctx.moveTo(knots[i][a].x, knots[i][a].y);
          ctx.lineTo(knots[i + 1][b].x, knots[i + 1][b].y);
          drawing = true;
        }
      }
    }
    ctx.stroke();
  }

  // Cords from the crown to the rim. Gathered, they are the folds of the cloth.
  ctx.globalAlpha = mix(0.8, 0.7, open);
  ctx.beginPath();
  for (let cord = 0; cord < CORDS; cord++) {
    const k = (cord * n) / CORDS;
    // The hollows between the folds are drawn lighter.
    const bold = mix(cord % 2 ? 0.55 : 1, 0.8, open) * mix(0.35, 1, near[k]) * weight;
    const path = [crown, ...knots.map((row) => row[k])];
    ribbon(ctx, path, path.map((_, i) => bold * mix(0.25, 0.85, Math.sin((Math.PI * i) / (path.length - 1) * 0.8))));
  }
  ctx.fill();

  // The lead line round the edge, and its sinkers.
  const rim = knots[rows];
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  ribbon(ctx, rim, near.map((k) => mix(0.35, mix(0.75, 1.15, open), k) * weight), true);
  ctx.fill();
  ctx.beginPath();
  for (let k = 0; k < n; k += 2) {
    // Bunched together, only every other sinker shows.
    const shown = k % 4 ? open * (1 - close) : 1;
    const size = mix(0.5, 1, near[k]) * mix(1.8, 2.5, open) * mix(1, 0.75, close) * weight * shown;
    if (size < 0.2) continue;
    const [a, b] = [rim[(k + n - 1) % n], rim[(k + 1) % n]];
    ctx.moveTo(rim[k].x, rim[k].y);
    ctx.ellipse(rim[k].x, rim[k].y, size * mix(1, 1.5, open), size, Math.atan2(b.y - a.y, b.x - a.x), 0, TURN);
  }
  ctx.fill();

  // The rope back to his hands: slack in the air, and drawn tight as he hauls.
  if (t <= RELEASE) return;
  const tight = smooth(clamp((t - LAND) / 0.22));
  const far = Math.hypot(hand.x - crown.x, hand.y - crown.y);
  const sag = far * mix(mix(0.26, 0.1, fly), 0.015, tight);
  const bend = { x: (hand.x + crown.x) / 2, y: (hand.y + crown.y) / 2 + sag };
  ctx.lineWidth = 1.9 * weight;
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  ctx.moveTo(hand.x, hand.y);
  ctx.quadraticCurveTo(bend.x, bend.y, crown.x, crown.y);
  ctx.stroke();
  // The ring that ties it to the crown.
  ctx.beginPath();
  ctx.arc(crown.x, crown.y, 2.4 * weight * open, 0, TURN);
  ctx.fill();
};

// Drops thrown up along the rim where the net comes down. `since` is the seconds since then.
export const drawSpray = (ctx: CanvasRenderingContext2D, shot: Throw, since: number, color: string) => {
  if (since < 0 || since > 1.1) return;
  const { target, radius } = shot;
  ctx.fillStyle = color;
  for (let i = 0; i < 44; i++) {
    // Fixed scatter, so every landing is drawn the same way.
    const [a, b, c] = [12.9898, 78.233, 37.719].map((n) => {
      const x = Math.sin((i + 1) * n) * 43758.5453;
      return x - Math.floor(x);
    });
    const across = (i / 43) * 2 - 1;
    const rise = radius * (1.1 + 1.5 * a) * (0.75 + 0.25 * Math.abs(across));
    const x = target.x + across * radius + (across * radius * 0.5 + (b - 0.5) * radius * 0.5) * since;
    const y = target.y - rise * since + radius * 2.6 * since * since;
    if (y > target.y) continue;
    ctx.globalAlpha = 0.9 * clamp((1.1 - since) * 2);
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, radius * (0.006 + 0.011 * c)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};
