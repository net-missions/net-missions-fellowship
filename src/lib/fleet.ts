// The other boats out fishing around him. They are scattered as boats at sea are,
// some near each other and some alone, with no rows or rings. Places are in metres from his boat: x to the right, y away.
import { drawFisherman, drawGrip, haulAt, holdAt, mendAt, palmsAt, waveAt } from '@/lib/fisherman';
import { drawBoat, SMALLEST } from '@/lib/from-above';
import { asOne, clamp, createPen, INK, mix, points, SKIN, smooth, trace, type Point } from '@/lib/ink';
import { BLACK_HAIR, PEOPLE, type Look } from '@/lib/people';
import type { Camera } from '@/lib/voyage';

const BOATS = 58;
// Many more fish the sea beyond them, as far as it can be seen from above.
const BEYOND = 420;
// The boat picture: its size, its waterline, and room above it for his hat.
const PICTURE = { width: 1200, height: 819, line: 0.845 * 819, above: 60 };

export type FleetBoat = { x: number; y: number; turn: number; flip: boolean; look: number; beat: number; does: 'haul' | 'wave' | 'mend' | 'hold' };

// The same scatter every time.
const scatter = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

// Who is in a boat, which way it lies and what they are doing.
const crewed = (place: { x: number; y: number }, n: number): FleetBoat => {
  const look = Math.floor(scatter(n + 15000) * PEOPLE.length);
  return {
    ...place,
    turn: (scatter(n + 20500) - 0.5) * 0.9,
    flip: scatter(n + 25000) > 0.5,
    look,
    beat: scatter(n + 30500),
    does: PEOPLE[look].child ? 'hold' : (['haul', 'haul', 'wave', 'mend'] as const)[Math.floor(scatter(n + 35000) * 4)],
  };
};

// His own boat is the first, at 0, 0. The rest fall where they may, thinning out with the distance.
export const FLEET: FleetBoat[] = [];
for (let n = 0; FLEET.length <= BOATS && n < 4000; n++) {
  const angle = scatter(n) * Math.PI * 2;
  // An uneven edge, so the whole fleet has no shape either.
  const reach = 215 + 70 * Math.sin(angle * 2 + 1) + 45 * Math.sin(angle * 3 + 2.4);
  const away = FLEET.length ? 36 + reach * scatter(n + 5000) ** 0.75 : 0;
  const place = { x: away * Math.cos(angle), y: away * Math.sin(angle) };
  // Each wants its own amount of room.
  const room = 20 + 26 * scatter(n + 10000) ** 1.5;
  if (FLEET.some(({ x, y }) => Math.hypot(x - place.x, y - place.y) < room)) continue;
  FLEET.push(crewed(place, n));
}
export const SEA: FleetBoat[] = [];
for (let n = 40000; SEA.length < BEYOND && n < 48000; n++) {
  const place = { x: mix(-2500, 1300, scatter(n)), y: mix(-1200, 1200, scatter(n + 10000)) };
  const away = Math.hypot(place.x, place.y);
  // Fewer the further out, so there is no edge to them.
  if (away < 230 || scatter(n + 20000) > Math.exp(-away / 1500)) continue;
  const room = 36 + 60 * scatter(n + 30000) ** 1.5;
  if ([...FLEET, ...SEA].some(({ x, y }) => Math.hypot(x - place.x, y - place.y) < room)) continue;
  SEA.push(crewed(place, n));
}

// The people close by, in the open water in front of him. The young woman has turned to him and
// waves, and the girl on his other side waves back.
export const NEARBY: FleetBoat[] = [
  { x: -9, y: -3.5, look: 0, flip: true, turn: 0.12, beat: 0.1, does: 'wave' },
  { x: -23, y: 1.5, look: 1, flip: true, turn: -0.3, beat: 0.35, does: 'haul' },
  { x: 3, y: -12, look: 2, flip: false, turn: -0.1, beat: 0.6, does: 'hold' },
  { x: -16, y: -12.5, look: 3, flip: true, turn: 0.25, beat: 0.8, does: 'mend' },
  { x: 9, y: 13, look: 4, flip: false, turn: 0.35, beat: 0.72, does: 'wave' },
];

// Where a boat is once they have drifted closer to him, each still heading its own way.
type Spot = { x: number; y: number; turn: number };
export const spotOf = (boat: FleetBoat, gathered: number): Spot => {
  const away = Math.hypot(boat.x, boat.y);
  // His own boat and the ones close by stay where they are.
  if (gathered <= 0 || away < 30) return boat;
  const k = smooth(gathered);
  const nearer = mix(1, (30 + (away - 36) * 0.7) / away, k);
  return { x: boat.x * nearer, y: boat.y * nearer, turn: boat.turn * mix(1, 2.6, k) };
};

// Where a place on the water is on the screen, and how many pixels a metre takes there.
export const onWater = ({ distance, pitch, x, y, focal }: Camera, place: { x: number; y: number }) => {
  const away = distance * 1000 + place.y * Math.cos(pitch);
  // Behind the camera, or right under it.
  if (away < 6) return null;
  const metre = focal / away;
  return { x: x + place.x * metre, y: y - place.y * Math.sin(pitch) * metre, metre };
};

// Each boat is drawn once at a few sizes and then stamped, so a sea full of them stays quick.
// Only a couple are made in any one frame; until then the nearest size stands in.
const stamps = new Map<string, Map<number, HTMLCanvasElement>>();
let budget = 0;
const stamp = (key: string, metre: number, most: number, [width, height]: [number, number], paint: (ctx: CanvasRenderingContext2D, size: number) => void) => {
  const size = Math.min(most, 2 ** Math.ceil(Math.log2(Math.max(1, metre))));
  const sizes = stamps.get(key) ?? new Map<number, HTMLCanvasElement>();
  stamps.set(key, sizes);
  const ready = sizes.get(size);
  if (ready) return ready;
  if (budget <= 0) {
    const nearest = [...sizes.keys()].sort((a, b) => Math.abs(Math.log2(a / size)) - Math.abs(Math.log2(b / size)))[0];
    return sizes.get(nearest);
  }
  budget -= 1;
  const made = document.createElement('canvas');
  made.width = Math.ceil(width * size);
  made.height = Math.ceil(height * size);
  const ctx = made.getContext('2d');
  if (ctx) paint(ctx, size);
  sizes.set(size, made);
  return made;
};

// The boat picture with the red line along its hull in another colour.
const paintBoat = (ctx: CanvasRenderingContext2D, picture: HTMLImageElement, stripe: string) => {
  ctx.drawImage(picture, 0, 0, PICTURE.width, PICTURE.height);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(stripe.slice(i, i + 2), 16));
  const image = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  const { data } = image;
  for (let i = 0; i < data.length; i += 4) {
    // How red a spot is, leaving out skin and bamboo.
    const red = clamp((data[i] - Math.max(data[i + 1], data[i + 2]) - 70) / 60);
    if (!red || data[i + 1] > data[i + 2] * 1.5 + 24) continue;
    const light = data[i] / 196;
    data[i] = mix(data[i], r * light, red);
    data[i + 1] = mix(data[i + 1], g * light, red);
    data[i + 2] = mix(data[i + 2], b * light, red);
  }
  ctx.putImageData(image, 0, 0);
};

const PIGTAIL = points([948, 486], [976, 494], [984, 524], [974, 544], [974, 544], [962, 520], [944, 508]);
const FRINGE = points([888, 500], [894, 474], [926, 462], [956, 476], [962, 510], [950, 530], [950, 530], [938, 502], [910, 492]);
const BODY = points([882, 634], [888, 582], [908, 548], [944, 546], [966, 578], [974, 634], [974, 634], [930, 640], [882, 634]);

// A little girl on her mother's lap, who waves too.
const drawChild = (ctx: CanvasRenderingContext2D, line: number, time: number) => {
  const { fill, outline, limb } = createPen(ctx, line);
  const both = (shape: typeof BODY, color: string) => {
    fill(shape, color);
    outline(shape);
  };
  limb(points([914, 618], [870, 632], [862, 674]), [14, 13, 9], SKIN);
  both(PIGTAIL, BLACK_HAIR);
  both(BODY, '#e3a526');
  limb([{ x: 924, y: 512 }, { x: 924, y: 514 }], [34, 34], SKIN);
  both(FRINGE, BLACK_HAIR);
  const at = (time + 3) % 7;
  const up = smooth(clamp(at / 0.5)) * (1 - smooth(clamp((at - 3.4) / 0.6)));
  const side = 9 * up * Math.sin(at * Math.PI * 2.6);
  limb(points([914, 572], [mix(890, 884, up), mix(602, 562, up)], [mix(864, 872, up) + side, mix(612, 526, up)]), [11, 10, 9], SKIN);
};

// The net being mended, hanging from the two hands into the boat.
const drawMending = (ctx: CanvasRenderingContext2D, far: Point, near: Point, line: number) => {
  const foot = 640;
  const at = (u: number, v: number) => {
    const top = { x: mix(far.x, near.x, u), y: mix(far.y, near.y, u) + 22 * Math.sin(Math.PI * u) };
    const spread = v ** 0.7;
    return { x: mix(top.x, mix(far.x - 62, near.x + 34, u), spread), y: mix(top.y, foot, v) };
  };
  const along = [0, 0.2, 0.4, 0.6, 0.8, 1];
  ctx.beginPath();
  trace(ctx, [...along.map((v) => at(0, v)), ...along.map((v) => at(1, 1 - v))], true);
  ctx.fillStyle = 'rgba(226, 236, 240, 0.72)';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = line * 0.9;
  ctx.stroke();
  // The mesh runs both ways across it.
  ctx.lineWidth = line * 0.45;
  ctx.beginPath();
  for (let i = -5; i <= 5; i++) {
    for (const way of [1, -1]) {
      let open = false;
      for (let v = 0; v <= 1.001; v += 0.05) {
        const u = (way > 0 ? i / 5 : 1 - i / 5) + way * v;
        if (u < 0 || u > 1) {
          open = false;
          continue;
        }
        const p = at(u, v);
        if (open) ctx.lineTo(p.x, p.y);
        else ctx.moveTo(p.x, p.y);
        open = true;
      }
    }
  }
  ctx.stroke();
};

// Where the rope comes out of the water, just past the bow.
const ROPE_FROM = { x: -8, y: PICTURE.line };

type Doing = Pick<FleetBoat, 'look' | 'does' | 'beat'>;

// Someone in their boat, hauling in a rope hand over hand, waving, or mending a net.
export const paintPerson = (ctx: CanvasRenderingContext2D, { look, does, beat }: Doing, scale: number, time: number) => {
  const person = PEOPLE[look];
  const line = Math.max(3.8, 1.15 / scale);
  if (does === 'hold') {
    drawFisherman(ctx, holdAt(time), scale, person, () => {
      ctx.save();
      ctx.translate(-268, -112);
      drawChild(ctx, line, time);
      ctx.restore();
    });
    return;
  }
  if (does === 'wave') {
    drawFisherman(ctx, waveAt(time + beat * 8), scale, person);
    return;
  }
  if (does === 'mend') {
    const pose = mendAt(time);
    const { near, far } = palmsAt(pose);
    drawFisherman(ctx, pose, scale, person);
    drawMending(ctx, far, near, line);
    drawGrip(ctx, pose, scale);
    return;
  }
  const { pose, rope } = haulAt(time / (3 + beat * 0.8) + beat * 3.7, ROPE_FROM);
  drawFisherman(ctx, pose, scale, person);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(4, 1 / scale);
  ctx.beginPath();
  for (const { x, y } of [ROPE_FROM, ...rope]) ctx.lineTo(x, y);
  ctx.stroke();
  drawGrip(ctx, pose, scale);
};

const TALL = ((PICTURE.height + PICTURE.above) / PICTURE.width) * 7;
// The boat alone, or with its person already in it.
const fromSide = (picture: HTMLImageElement, { look, does }: Doing, metre: number, manned: boolean) =>
  stamp(`side ${look} ${manned ? does : does === 'haul'}`, metre, 128, [7, TALL], (ctx, size) => {
    const scale = (size * 7) / PICTURE.width;
    ctx.scale(scale, scale);
    ctx.translate(0, PICTURE.above);
    paintBoat(ctx, picture, PEOPLE[look].stripe);
    if (manned) paintPerson(ctx, { look, does, beat: look * 0.1 }, scale, 1.4);
  });

const fromTop = (look: number, metre: number) =>
  stamp(`top ${look}`, metre, 64, [8, 4], (ctx, size) => {
    const { shirt, stripe, hat, hairColor: hair } = PEOPLE[look];
    ctx.translate(4 * size, 2 * size);
    drawBoat(ctx, size, 0, { shirt, stripe, hair, hat: hat === 'salakot' || hat === 'sun' });
  });

// The same boat without the braced feet in the picture, for people who sit or stand upright.
let empty: HTMLImageElement | undefined;
const emptyBoat = () => {
  if (!empty) {
    empty = new Image();
    empty.src = '/photos/scene/boat-empty.webp';
  }
  return empty;
};
const ready = (picture: HTMLImageElement) => picture.complete && picture.naturalWidth > 0;

type Sea = {
  camera: Camera;
  width: number;
  height: number;
  time: number;
  ratio: number;
  picture: HTMLImageElement;
  // How much of the fleet shows, how much of it is seen from the side, and how far they have come together.
  shown: number;
  side: number;
  gathered: number;
  // Boats fade under words on the screen.
  quiet: { left: number; top: number; right: number; bottom: number; amount: number } | null;
};

export const drawFleet = (ctx: CanvasRenderingContext2D, { camera, width, height, time, ratio, picture, shown, side, gathered, quiet }: Sea) => {
  const other = emptyBoat();
  const metre = camera.focal / (camera.distance * 1000);
  const base = shown * clamp((metre - 0.25) / 0.5);
  if (base <= 0) return;
  const clear = (x: number, y: number, reach: number) => {
    if (!quiet) return 1;
    const out = Math.max(quiet.left - x, x - quiet.right, quiet.top - y, y - quiet.bottom) - reach;
    return 1 - quiet.amount * (1 - clamp(out / 50));
  };
  budget = 2;
  ctx.save();

  // The far ones first. Those beyond the fleet come into sight from above, or they would crowd the horizon.
  const above = 1 - side;
  const boats = [...FLEET, ...NEARBY, ...(above > 0 ? SEA : [])]
    .filter(({ x, y }) => x || y)
    .map((boat, i) => ({ boat, spot: spotOf(boat, gathered), seen: i < FLEET.length + NEARBY.length - 1 ? 1 : above }))
    .sort((a, b) => b.spot.y - a.spot.y);
  for (const { boat, spot, seen } of boats) {
    const at = onWater(camera, spot);
    if (!at) continue;
    const room = 8 * at.metre;
    if (at.x < -room || at.x > width + room || at.y < -room || at.y > height + room) continue;
    // One right in front of the camera waits until there is room for it.
    const alpha = base * seen * clear(at.x, at.y - 2.4 * at.metre * side, NEARBY.includes(boat) ? 0 : 4 * at.metre) * clamp((camera.focal / at.metre - 9) / 6);
    if (alpha < 0.01) continue;
    ctx.save();
    ctx.translate(at.x, at.y);
    const hull = boat.does === 'haul' ? picture : other;
    if (side > 0 && ready(hull)) {
      ctx.save();
      // The distance takes the colour out of them.
      const solid = alpha * side * mix(0.45, 1, clamp(at.metre / 14));
      const scale = (at.metre * 7) / PICTURE.width;
      // Close by, they move.
      const live = at.metre > 14;
      const drawn = fromSide(hull, boat, at.metre * ratio, !live);
      // It rides the swell: up and down, and tipping a little behind that.
      const swell = time * 0.8 + boat.x * 0.09 + boat.y * 0.05;
      ctx.translate(0, 0.07 * at.metre * Math.sin(swell));
      ctx.rotate(0.013 * Math.cos(swell - 0.4) + 0.005 * Math.sin(time * 1.3 + boat.beat * 6));
      ctx.scale(boat.flip ? -scale : scale, scale);
      ctx.translate(-PICTURE.width / 2, -PICTURE.line);
      if (drawn) {
        const paint = (on: CanvasRenderingContext2D) => {
          on.drawImage(drawn, 0, -PICTURE.above, PICTURE.width, PICTURE.height + PICTURE.above);
          if (live) paintPerson(on, boat, scale, time);
        };
        if (live) {
          const m = at.metre;
          asOne(ctx, solid, ratio, { left: at.x - 4 * m, right: at.x + 4 * m, top: at.y - 5 * m, bottom: at.y + 1.5 * m }, paint);
        } else {
          ctx.globalAlpha = solid;
          paint(ctx);
        }
      }
      ctx.restore();
    }
    if (side < 1) {
      ctx.globalAlpha = alpha * (1 - side);
      ctx.scale(boat.flip ? -1 : 1, Math.max(0.3, Math.sin(camera.pitch)));
      ctx.rotate(spot.turn + 0.03 * Math.sin(time * 0.8 + boat.beat * 6));
      const size = Math.max(at.metre, SMALLEST);
      const drawn = fromTop(boat.look, size * ratio);
      if (drawn) ctx.drawImage(drawn, -4 * size, -2 * size, 8 * size, 4 * size);
    }
    ctx.restore();
  }
  ctx.restore();
};
