// What the camera sees below it: the boat from above, and birds crossing between.
import type { Place } from '@/content/church';
import { clamp, INK, SKIN, STRAW, type Point } from '@/lib/ink';
import { between, placeOn, type Camera } from '@/lib/voyage';

// From high up the boats stay this big, in pixels a metre, so they can still be seen as they fade.
export const SMALLEST = 1.4;

const RED = '#c41212';
const BAMBOO = '#e6cf98';

const oval = (ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
};

// The boat and its man, with his catch if the net is `full`. `metre` is how many pixels a metre takes.
export const drawBoat = (ctx: CanvasRenderingContext2D, metre: number, time: number, { shirt = RED, stripe = RED, full = true, hat = true, hair = '#33211b' } = {}) => {
  ctx.save();
  ctx.scale(metre, metre);
  ctx.rotate(0.03 * Math.sin(time * 0.8));
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  // From high up the ink must not swallow the boat: its line stays thin and the white hull grows broader.
  const line = Math.max(0.05, Math.min(0.12, 0.9 / metre));
  const broad = Math.min(0.5, 1.2 / metre);
  const pole = (from: Point, to: Point, width: number) => {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.strokeStyle = INK;
    ctx.lineWidth = width + line * 2;
    ctx.stroke();
    ctx.strokeStyle = BAMBOO;
    ctx.lineWidth = width;
    ctx.stroke();
    ctx.strokeStyle = INK;
  };
  for (const side of [-1, 1]) pole({ x: -1.9, y: side * 1.5 }, { x: 2.3, y: side * 1.5 }, 0.16);

  const hull = (inset: number) => {
    const long = 3.5 - inset * 1.6;
    const half = 0.56 + broad - inset;
    ctx.beginPath();
    ctx.moveTo(-long, 0);
    ctx.bezierCurveTo(-long * 0.55, -half * 1.3, long * 0.55, -half * 1.3, long, 0);
    ctx.bezierCurveTo(long * 0.55, half * 1.3, -long * 0.55, half * 1.3, -long, 0);
    ctx.closePath();
  };
  ctx.lineWidth = line;
  hull(0);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.stroke();
  hull(0.09);
  ctx.strokeStyle = stripe;
  ctx.lineWidth = 0.09;
  ctx.stroke();
  hull(0.17);
  ctx.fillStyle = '#d7dcd8';
  ctx.fill();
  for (const x of [-1.2, 1.5]) pole({ x, y: -1.5 }, { x, y: 1.5 }, 0.11);

  // The net, full, in the bow.
  ctx.lineWidth = line;
  if (full) {
    oval(ctx, -2, 0, 0.42, 0.27);
    ctx.fillStyle = '#7fa5bc';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#eef4f7';
    for (const [x, y] of [[-2.15, -0.08], [-1.92, 0.04], [-2.08, 0.13], [-1.85, -0.12]]) {
      oval(ctx, x, y, 0.13, 0.05);
      ctx.fill();
    }
  }

  // The man: shoulders, hands on the rope, and his hat.
  ctx.fillStyle = SKIN;
  for (const y of [-0.2, 0.2]) {
    oval(ctx, -0.55, y * 0.6, 0.12, 0.09);
    ctx.fill();
    ctx.stroke();
  }
  oval(ctx, 0.02, 0, 0.3, 0.5);
  ctx.fillStyle = shirt;
  ctx.fill();
  ctx.stroke();
  oval(ctx, -0.05, 0, hat ? 0.42 : 0.25, hat ? 0.42 : 0.25);
  ctx.fillStyle = hat ? STRAW : hair;
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = line * 0.5;
  for (let i = 0; hat && i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(-0.05 + 0.08 * Math.cos(a), 0.08 * Math.sin(a));
    ctx.lineTo(-0.05 + 0.36 * Math.cos(a), 0.36 * Math.sin(a));
    ctx.stroke();
  }
  ctx.restore();
};

// Each bird: its place in the flock, its size and the beat of its wings.
const FLOCK = [
  [0, 0, 1, 0], [-0.07, 0.06, 0.85, 1.4], [-0.075, -0.055, 0.9, 2.6], [-0.15, 0.115, 0.75, 0.7], [-0.16, -0.1, 0.8, 3.4],
];

// `across` runs from 0 to 1 as the flock crosses the screen.
const drawBirds = (ctx: CanvasRenderingContext2D, width: number, height: number, across: number, time: number) => {
  if (across <= 0 || across >= 1) return;
  const unit = Math.min(width, height);
  const heading = -0.42;
  // Nearer the camera, so they shrink as it climbs away.
  const near = 1.5 - across * 0.9;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.fillStyle = '#ffffff';
  for (const [along, aside, size, beat] of FLOCK) {
    const x = width * (-0.15 + 1.4 * across) + (along * Math.cos(heading) - aside * Math.sin(heading)) * unit * near;
    const y = height * (0.92 - 0.95 * across) + (along * Math.sin(heading) + aside * Math.cos(heading)) * unit * near;
    const s = unit * 0.045 * size * near;
    // A few beats, then a glide.
    const flap = Math.sin(time * 9 + beat) * Math.max(0, Math.sin(time * 1.1 + beat));
    const span = 1 - 0.28 * Math.abs(flap);
    const back = 0.25 + 0.3 * Math.max(0, flap);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(heading);
    ctx.scale(s, s);
    const wing = (side: number): Point[] => [
      { x: 0.24, y: side * 0.06 }, { x: 0.3, y: side * 0.45 * span }, { x: 0.02 - back * 0.4, y: side * span },
      { x: -0.02, y: side * 0.5 * span }, { x: -0.14, y: side * 0.08 },
    ];
    ctx.beginPath();
    const [right, left] = [wing(1), wing(-1)];
    ctx.moveTo(0.52, 0);
    for (const p of right) ctx.lineTo(p.x, p.y);
    ctx.lineTo(-0.5, 0.12);
    ctx.lineTo(-0.42, 0);
    ctx.lineTo(-0.5, -0.12);
    for (const p of left.reverse()) ctx.lineTo(p.x, p.y);
    ctx.closePath();
    ctx.lineWidth = Math.max(0.05, 1.1 / s);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
};

// A pin on the map with its name beside it. `named` fades the name on its own, and `room` is
// how far the name may reach to the left and right before it leaves the screen.
const drawPin = (ctx: CanvasRenderingContext2D, { name, label }: Place, first: boolean, named: number, room: [number, number], time: number) => {
  const shown = ctx.globalAlpha;
  const size = first ? 6 : 5;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  if (first) {
    const beat = (time * 0.5) % 1;
    ctx.globalAlpha = shown * (1 - beat);
    oval(ctx, 0, 0, size + beat * 16, size + beat * 16);
    ctx.stroke();
    ctx.globalAlpha = shown;
  }
  oval(ctx, 0, 0, size, size);
  ctx.fillStyle = RED;
  ctx.fill();
  ctx.stroke();
  if (named <= 0) return;
  ctx.globalAlpha = shown * named;
  ctx.font = '600 14px "Outfit Variable", system-ui, sans-serif';
  const wide = ctx.measureText(name).width + 22;
  const top = label === 'right' ? -14 : label === 'above' ? -42 : 14;
  const left = label === 'right' ? 15 : Math.max(room[0], Math.min(room[1] - wide, -wide / 2));
  ctx.beginPath();
  ctx.roundRect(left, top, wide, 28, 14);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textBaseline = 'middle';
  ctx.fillText(name, left + 11, top + 15);
};

type Above = { camera: Camera; climbed: number; width: number; height: number; time: number; places: Place[] };

export const drawFromAbove = (ctx: CanvasRenderingContext2D, { camera, climbed, width, height, time, places }: Above) => {
  const shown = ctx.globalAlpha;
  const metre = (camera.focal * 0.001) / camera.distance;
  ctx.save();
  ctx.translate(camera.x, camera.y);
  ctx.globalAlpha = shown * clamp((metre - 0.3) / 0.7);
  if (ctx.globalAlpha > 0) drawBoat(ctx, Math.max(metre, SMALLEST), time);
  ctx.restore();

  const pinned = between(climbed, 0.56, 0.61);
  if (pinned > 0) {
    const home = placeOn(camera, places[0]);
    const fromHome = (place: Place) => {
      const at = placeOn(camera, place);
      return Math.hypot(at.x - home.x, at.y - home.y);
    };
    // The names leave together, before the pins crowd. The globe itself carries no names.
    const named = clamp((Math.min(...places.slice(1).map(fromHome)) - 38) / 14);
    // The church's own city last, so it lies on top. The others go as they run into it.
    for (const place of [...places].reverse()) {
      const first = place === places[0];
      const at = placeOn(camera, place);
      ctx.save();
      ctx.translate(at.x, at.y);
      ctx.globalAlpha = pinned * (first ? 1 : clamp((fromHome(place) - 12) / 10));
      if (ctx.globalAlpha > 0) drawPin(ctx, place, first, named, [12 - at.x, width - 12 - at.x], time);
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  drawBirds(ctx, width, height, (climbed - 0.33) / 0.13, time);
};
