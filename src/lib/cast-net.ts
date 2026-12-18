// Draws a round cast net on a canvas for one moment of a throw.
// `t` runs from 0 (empty hands, no net yet) through RELEASE, the flight,
// LAND (touching the water) and on to 1 (closed round the fish and pulled toward the boat).
export const RELEASE = 0.16;
export const LAND = 0.6;

type Point = { x: number; y: number };
export type Throw = { t: number; hand: Point; target: Point; haulX: number; radius: number; depth: number; time: number };

const SPOKES = 32;
const RINGS = 10;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (n: number) => n * n * (3 - 2 * n);

// Where the net is: the middle of its weighted rim, its crown, and how far it has opened.
export const netAt = ({ t, hand, target, haulX, radius, depth }: Omit<Throw, 'time'>) => {
  const fly = clamp((t - RELEASE) / (LAND - RELEASE));
  const after = clamp((t - LAND) / (1 - LAND));
  const sink = smooth(clamp(after * 1.5));
  // Under water the weights draw together, and the net becomes a bag.
  const close = smooth(clamp((after - 0.25) / 0.65));
  const open = smooth(clamp(fly * 1.12));

  // The net streams out of the hands from nothing, weights first.
  const out = smooth(clamp(fly * 3.5));
  const length = Math.min(radius * 0.95, (target.y - hand.y) * 0.72);
  const start = { x: hand.x - length * 0.75 * out, y: hand.y + length * 0.35 * out };

  // The weights fly in an arc, and the crown follows them out of the hands.
  const rim = {
    x: mix(mix(start.x, target.x, fly), haulX, smooth(clamp((after - 0.15) / 0.85))),
    y: mix(start.y, target.y, fly) - length * 3.4 * fly * (1 - fly) + depth * sink,
  };
  const trail = (1 - fly) ** 1.7;
  const crown = {
    x: mix(rim.x, hand.x, mix(0.06 * (1 - sink), 1, trail)),
    y: mix(rim.y - mix(radius * 0.17 + depth * 0.5 * sink, Math.min(radius * 1.05, depth * 0.85), close), hand.y, trail),
  };
  return { rim, crown, out, open, fly, sink, close };
};

// One knot of the net: `turn` goes 0 to 1 round the rim, `f` from the crown (0) to the rim (1).
export const knotAt = (shot: Throw, turn: number, f: number): Point => {
  const { rim, crown, out, open, fly, sink, close } = netAt(shot);
  const { radius, time } = shot;
  const angle = turn * Math.PI * 2;
  // The side away from the thrower opens first; the near side catches up by landing.
  const far = (1 - Math.cos(angle)) / 2;
  const opened = smooth(clamp(open * 1.6 - 0.6 * (1 - far)));
  const flutter = 1 + 0.045 * Math.sin(angle * 5 + time * 3) * opened * (1 - 0.6 * sink);
  // Gathered, the net falls in folds.
  const fold = 1 + 0.4 * Math.sin(angle * 4) * (1 - opened);
  const width = mix(radius * 0.11 * fold * out, radius * flutter, opened) * mix(1, 0.8, sink);
  const height = mix(radius * 0.03 * out, radius * mix(0.36, 0.17, fly) * flutter, opened) * mix(1, 0.9, sink);
  // In the air the cloth bellies out behind its weights; under water it hangs like a bell.
  const bell = f ** mix(mix(0.55, 1.15, opened), 0.75, sink);
  const bag = 0.5 * Math.sin(Math.PI * (0.96 * f) ** 1.35) + 0.05 * f;
  const spread = mix(bell, bag, close);
  const fall = f ** mix(mix(1, 1.7, sink), 1, close);
  // Soft cloth: the water pushes it about, most of all while it sinks.
  const sway = radius * 0.035 * sink * f * (1 - 0.6 * close);
  const tilt = 0.32 * (1 - fly) * opened;
  const x = Math.cos(angle) * width * spread + Math.sin(time * 1.3 + f * 4) * sway;
  const y = Math.sin(angle) * height * spread + Math.sin(angle * 4) * radius * 0.035 * out * f * (1 - opened) + Math.sin(angle * 3 + time * 1.7) * sway;
  return {
    x: mix(crown.x, rim.x, f) + x * Math.cos(tilt) - y * Math.sin(tilt),
    y: mix(crown.y, rim.y, fall) + x * Math.sin(tilt) + y * Math.cos(tilt),
  };
};

// The catch: where each fish ends up in the bag (shares of its half-width and height), its
// size, the way it faces, and where it swims in from.
const FISH = [
  { x: -0.16, y: 0.5, size: 0.2, face: 1, from: [-1.1, 0.1] },
  { x: 0.17, y: 0.6, size: 0.23, face: -1, from: [1.2, 0.3] },
  { x: -0.08, y: 0.74, size: 0.21, face: 1, from: [-0.8, 0.5] },
  { x: 0.1, y: 0.37, size: 0.16, face: -1, from: [0.9, 0.25] },
] as const;

export const drawCatch = (ctx: CanvasRenderingContext2D, shot: Throw, outline: string) => {
  const { rim, crown, close } = netAt(shot);
  if (close <= 0) return;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.2;
  ctx.lineJoin = 'round';
  FISH.forEach(({ x, y, size, face, from }, i) => {
    const wide = shot.radius * 0.8;
    const away = 1 - close;
    const s = shot.radius * size * 0.5;
    ctx.save();
    ctx.globalAlpha = clamp(close * 2.5);
    ctx.translate(
      rim.x + (x + from[0] * away) * wide + Math.sin(shot.time * 1.4 + i * 2) * 2,
      mix(crown.y, rim.y, y) + from[1] * away * wide + Math.cos(shot.time * 1.7 + i) * 2,
    );
    ctx.rotate(0.14 * Math.sin(shot.time * 2.2 + i * 1.7));
    ctx.scale(face, 1);
    const tail = s * 0.16 * Math.sin(shot.time * 7 + i);
    ctx.fillStyle = i % 2 ? '#dbe6ee' : '#a9c4d6';
    ctx.beginPath();
    ctx.moveTo(s, 0);
    ctx.quadraticCurveTo(s * 0.3, -s * 0.62, -s * 0.6, 0);
    ctx.lineTo(-s * 1.1, -s * 0.36 + tail);
    ctx.lineTo(-s * 0.95, tail);
    ctx.lineTo(-s * 1.1, s * 0.36 + tail);
    ctx.lineTo(-s * 0.6, 0);
    ctx.quadraticCurveTo(s * 0.3, s * 0.62, s, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = outline;
    ctx.beginPath();
    ctx.arc(s * 0.6, -s * 0.06, Math.max(1, s * 0.07), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
};

export const drawNet = (ctx: CanvasRenderingContext2D, shot: Throw, color: string) => {
  const { crown, out, open, fly, close } = netAt(shot);
  if (fly <= 0) return;
  const { hand, radius } = shot;

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // The rope back to the hands: slack in mid-air, drawn out once the net is down.
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(hand.x, hand.y);
  const sag = radius * 0.3 * Math.sin(Math.PI * Math.min(1, fly * 0.8));
  ctx.quadraticCurveTo((hand.x + crown.x) / 2, (hand.y + crown.y) / 2 + sag, crown.x, crown.y);
  ctx.stroke();

  // Diamond mesh: each knot joins the two half a step over on the next ring.
  ctx.lineWidth = 0.9;
  ctx.globalAlpha = mix(0.42, 0.6, open);
  ctx.beginPath();
  for (let ring = 0; ring < RINGS; ring++) {
    const offset = ring % 2 ? 0.5 : 0;
    for (let spoke = 0; spoke < SPOKES; spoke++) {
      const from = knotAt(shot, (spoke + offset) / SPOKES, ring / RINGS);
      for (const side of [-0.5, 0.5]) {
        const to = knotAt(shot, (spoke + offset + side) / SPOKES, (ring + 1) / RINGS);
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
      }
    }
  }
  ctx.stroke();

  // The rim and its weights.
  const rim = Array.from({ length: SPOKES }, (_, spoke) => knotAt(shot, spoke / SPOKES, 1));
  ctx.globalAlpha = 1;
  ctx.lineWidth = mix(1, 1.6, open);
  ctx.beginPath();
  for (const p of rim) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  for (const p of rim) {
    ctx.moveTo(p.x, p.y);
    ctx.arc(p.x, p.y, mix(1.5, 2.3, open) * out * mix(1, 0.5, close), 0, Math.PI * 2);
  }
  ctx.fill();
};
