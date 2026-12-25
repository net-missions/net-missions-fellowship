// Draws the fisherman as a jointed figure, so his whole body makes the throw.
// Everything here is in the units of the boat picture (1200 by 819), facing left. His feet
// are part of the boat picture; the figure joins them at the ankles.
// The pose follows the same clock as the net: see `t` in cast-net.ts.
import { LAND, RELEASE, START } from '@/lib/cast-net';
import { CLOSED, drawHand, PALM } from '@/lib/fisherman-hands';
import { drawHatBack, drawHead } from '@/lib/fisherman-head';
import { clamp, createPen, mix, points, SKIN, SKIN_SHADE, smooth, type Pair, type Point } from '@/lib/ink';
import { FISHERMAN, type Look } from '@/lib/people';

// ---- Poses

export type Pose = {
  // How far the hips move from the drawn stance.
  hipX: number;
  hipY: number;
  // Degrees. Positive leans back, away from the water.
  lean: number;
  head: number;
  // Where each wrist is.
  near: Point;
  far: Point;
  // 0 is an open hand, 1 a closed one.
  grip: number;
  // The same for each hand, when they differ.
  grips?: { near: number; far: number };
  // How the legs are, when not braced against a pull.
  stance?: 'standing' | 'sitting';
};

type Key = { at: number; hip: Pair; lean: number; head: number; near: Pair; far: Pair; grip: number };

const KEYS: Key[] = [
  // Ready, the net gathered in both hands.
  { at: 0, hip: [10, 0], lean: 13, head: -8, near: [476, 268], far: [432, 246], grip: 1 },
  // Wound up: weight on the back leg, the net swung round beside the hip.
  { at: START, hip: [38, 14], lean: 24, head: -22, near: [668, 334], far: [598, 334], grip: 1 },
  // Swinging through, low.
  { at: mix(START, RELEASE, 0.5), hip: [6, 14], lean: 8, head: -8, near: [478, 330], far: [412, 312], grip: 1 },
  // Letting go, at full stretch.
  { at: RELEASE, hip: [-26, 2], lean: -5, head: -4, near: [322, 172], far: [264, 116], grip: 1 },
  // Following through.
  { at: RELEASE + 0.09, hip: [-34, 6], lean: -10, head: 4, near: [306, 214], far: [242, 156], grip: 0 },
  { at: mix(RELEASE, LAND, 0.65), hip: [-20, 2], lean: -3, head: -2, near: [356, 258], far: [276, 194], grip: 0.25 },
  // The net is down; he takes up the rope.
  { at: LAND, hip: [-8, 2], lean: 2, head: 0, near: [412, 262], far: [314, 226], grip: 1 },
];

// How many times each hand pulls the rope in.
const PULLS = 3;

const blend = (a: Key, b: Key, k: number): Pose => ({
  hipX: mix(a.hip[0], b.hip[0], k),
  hipY: mix(a.hip[1], b.hip[1], k),
  lean: mix(a.lean, b.lean, k),
  head: mix(a.head, b.head, k),
  near: { x: mix(a.near[0], b.near[0], k), y: mix(a.near[1], b.near[1], k) },
  far: { x: mix(a.far[0], b.far[0], k), y: mix(a.far[1], b.far[1], k) },
  grip: mix(a.grip, b.grip, k),
});

// `time` is in seconds and keeps him breathing; leave it at 0 for a still picture.
export const poseAt = (t: number, time: number): Pose => {
  const next = KEYS.findIndex((key) => key.at > t);
  const to = next < 0 ? KEYS.length - 1 : next;
  const from = Math.max(0, next < 0 ? to : to - 1);
  const span = KEYS[to].at - KEYS[from].at;
  const k = span ? clamp((t - KEYS[from].at) / span) : 1;
  // The swing runs straight through its middle, so it does not stall there.
  const swing = t > START && t < RELEASE;
  const eased = !swing ? smooth(k) : KEYS[from].at === START ? k * k : 1 - (1 - k) ** 2;
  const pose = blend(KEYS[from], KEYS[to], eased);

  // Hand over hand: one hand reaches down the rope while the other draws it in.
  const hauled = clamp((t - LAND) / (1 - LAND));
  if (hauled > 0) {
    const start = smooth(clamp(hauled * 6));
    const turn = hauled * PULLS * Math.PI * 2;
    const reach = (angle: number) => ({
      x: 402 - 62 * Math.cos(angle),
      y: 262 - 12 * Math.cos(angle) - 20 * Math.sin(angle),
    });
    const far = reach(turn);
    const near = reach(turn + Math.PI);
    pose.far = { x: mix(pose.far.x, far.x, start), y: mix(pose.far.y, far.y - 8, start) };
    pose.near = { x: mix(pose.near.x, near.x + 34, start), y: mix(pose.near.y, near.y + 10, start) };
    pose.lean += start * (9 + 5 * Math.sin(turn * 2 - 0.6));
    pose.hipX += start * (24 + 6 * Math.sin(turn * 2 - 0.6));
    pose.hipY += start * 12;
    pose.head -= start * 8;
  }

  const breath = Math.sin(time * 1.7);
  pose.lean += breath * 0.7;
  pose.head += Math.sin(time * 0.6) * 1.6;
  for (const hand of [pose.near, pose.far]) hand.y += breath * 1.8;
  return pose;
};

// ---- The figure

const HIP = { x: 640, y: 352 };
const NECK = { x: 540, y: 128 };
const NEAR_SHOULDER = { x: 588, y: 166 };
const FAR_SHOULDER = { x: 522, y: 160 };
const UPPER = 122;
const FORE = 118;

const turned = (p: Point, about: Point, degrees: number): Point => {
  const a = (degrees * Math.PI) / 180;
  const x = p.x - about.x;
  const y = p.y - about.y;
  return { x: about.x + x * Math.cos(a) - y * Math.sin(a), y: about.y + x * Math.sin(a) + y * Math.cos(a) };
};

// Points on the upper body, after the hips have moved and the back has leaned.
const onBody = (pose: Pose) => (p: Point): Point => {
  const q = turned(p, HIP, pose.lean);
  return { x: q.x + pose.hipX, y: q.y + pose.hipY };
};

// Shoulder, elbow and wrist. The elbow always drops below the line between the other two.
const arm = (shoulder: Point, hand: Point, fore = FORE) => {
  const dx = hand.x - shoulder.x;
  const dy = hand.y - shoulder.y;
  const reach = Math.max(1, Math.hypot(dx, dy));
  const d = Math.min(reach, (UPPER + fore) * 0.995);
  const wrist = { x: shoulder.x + (dx / reach) * d, y: shoulder.y + (dy / reach) * d };
  const along = (UPPER ** 2 - fore ** 2 + d ** 2) / (2 * d);
  const out = Math.sqrt(Math.max(0, UPPER ** 2 - along ** 2));
  const ux = dx / reach;
  const uy = dy / reach;
  // The side of the line that points down, or back when the arm hangs.
  const elbow = { x: shoulder.x + ux * along - uy * out, y: shoulder.y + uy * along + ux * out };
  const other = { x: shoulder.x + ux * along + uy * out, y: shoulder.y + uy * along - ux * out };
  const lower = (p: Point) => p.y + p.x * 0.75;
  return { shoulder, elbow: lower(elbow) > lower(other) ? elbow : other, wrist };
};

export type Grip = { near: Point; far: Point };

// Where the palms are, so the net and its rope can be tied to them.
export const palmsAt = (pose: Pose): Grip => {
  const place = onBody(pose);
  const palm = (shoulder: Point, hand: Point) => {
    const { elbow, wrist } = arm(place(shoulder), hand);
    return { x: wrist.x + ((wrist.x - elbow.x) / FORE) * PALM, y: wrist.y + ((wrist.y - elbow.y) / FORE) * PALM };
  };
  return { near: palm(NEAR_SHOULDER, pose.near), far: palm(FAR_SHOULDER, pose.far) };
};

// ---- Hauling, hand over hand, for as long as anyone looks

// How much of a round a hand spends pulling, and how far it draws the rope in.
const HOLD = 0.6;
const STROKE = 130;
// Where the near hand lets go. The far one lets go a little sooner, being further forward.
const LET_GO = { x: 470, y: 185 };
const FAR_AHEAD = 35;

export type Haul = { pose: Pose; rope: [Point, Point] };

// `from` is where the rope comes out of the water, and `round` counts the rounds: in each one
// both hands take a turn. The hands pull along the line of the rope at one speed, so it never
// slips or jumps, and swing back over the top of it with the fingers open.
// `rope` is the stretch they hold: the hand nearest the water first.
export const haulAt = (round: number, from: Point): Haul => {
  // Each pull starts with some effort and eases off.
  const phase = round + 0.018 * Math.sin(round * Math.PI * 4);
  const long = Math.hypot(LET_GO.x - from.x, LET_GO.y - from.y);
  const ux = (LET_GO.x - from.x) / long;
  const uy = (LET_GO.y - from.y) / long;
  const hand = (offset: number, ahead: number) => {
    const at = (((phase + offset) % 1) + 1) % 1;
    const k = clamp((at - HOLD) / (1 - HOLD));
    let along = STROKE * Math.min(1, at / HOLD);
    if (k > 0) {
      // Back to the front, leaving and arriving at the speed of the rope.
      const speed = (STROKE / HOLD) * (1 - HOLD);
      along = STROKE * (1 - smooth(k)) + speed * k * (1 - k) * (1 - 2 * k);
    }
    const lift = 34 * Math.sin(Math.PI * k) ** 2;
    const s = along - STROKE - ahead;
    return {
      at,
      s,
      grip: 1 - 0.85 * Math.sin(Math.PI * k),
      palm: { x: LET_GO.x + ux * s + uy * lift, y: LET_GO.y + uy * s - ux * lift },
    };
  };
  const far = hand(0, FAR_AHEAD);
  const near = hand(0.5, 0);

  // The body reaches forward for each hold and leans back into the pull.
  const sway = -Math.cos((phase - 0.03) * Math.PI * 4);
  const pose: Pose = {
    hipX: 6 + 7 * sway,
    hipY: 9 + 3 * sway,
    lean: 4 + 3.5 * sway,
    head: -5 - 2 * sway,
    near: near.palm,
    far: far.palm,
    grip: 1,
    grips: { near: near.grip, far: far.grip },
  };
  const place = onBody(pose);
  const wristFor = (shoulder: Point, palm: Point) => {
    const { elbow, wrist: end } = arm(place(shoulder), palm, FORE + PALM);
    const k = FORE / (FORE + PALM);
    return { x: mix(elbow.x, end.x, k), y: mix(elbow.y, end.y, k) };
  };
  pose.near = wristFor(NEAR_SHOULDER, near.palm);
  pose.far = wristFor(FAR_SHOULDER, far.palm);

  const [first, last] = [far, near].filter(({ at }) => at < HOLD).sort((a, b) => a.s - b.s);
  const loose = [far, near].find(({ at }) => at >= HOLD);
  let end = (last ?? first).palm;
  if (!last && loose) {
    // The end just let go drops back to the hand that still holds.
    const k = smooth(clamp((loose.at - HOLD) / 0.14));
    const top = { x: LET_GO.x - ux * (loose === far ? FAR_AHEAD : 0), y: LET_GO.y - uy * (loose === far ? FAR_AHEAD : 0) };
    end = { x: mix(top.x, first.palm.x, k), y: mix(top.y, first.palm.y, k) + 26 * Math.sin(Math.PI * k) };
  }
  return { pose, rope: [first.palm, end] };
};

// ---- Between hauls

// Standing upright, with an arm that goes up to wave every few seconds.
export const waveAt = (time: number): Pose => {
  const at = ((time % 8) + 8) % 8;
  const up = smooth(clamp(at / 0.7)) * (1 - smooth(clamp((at - 4.2) / 0.8)));
  const side = Math.sin(at * Math.PI * 2.1) * up;
  const breath = Math.sin(time * 1.5);
  const sway = 3 * Math.sin(time * 0.7);
  return {
    stance: 'standing',
    hipX: sway,
    hipY: 0,
    lean: 17 + 0.7 * breath,
    head: -16 + 1.5 * Math.sin(time * 0.6),
    near: { x: mix(616, 506, up) + side * 22 + sway, y: mix(388, 28, up) + Math.abs(side) * 6 - 20 * Math.sin(Math.PI * up) + breath },
    far: { x: 552 + sway, y: 366 + breath },
    grip: 0.4,
    grips: { near: 0.4 * (1 - up), far: 0.4 },
  };
};

// Sitting in the boat. Hips, back and head are the same whatever the hands do.
const seated = (time: number, look: number) => ({
  stance: 'sitting' as const,
  hipX: 95,
  hipY: 215,
  lean: 15 + 0.8 * Math.sin(time * 1.4),
  head: look + 1.5 * Math.sin(time * 0.5),
});

// Mending a net: the far hand holds it up while the near one works the needle in and out.
export const mendAt = (time: number): Pose => {
  const stitch = time * 2.4;
  const breath = Math.sin(time * 1.4);
  return {
    ...seated(time, -26),
    near: { x: 604 + 18 * Math.sin(stitch), y: 474 - 14 * Math.cos(stitch) + breath },
    far: { x: 548, y: 456 + 2 * breath },
    grip: 1,
  };
};

// Holding a child on her lap.
export const holdAt = (time: number): Pose => {
  const breath = Math.sin(time * 1.4);
  return {
    ...seated(time, -22),
    near: { x: 634, y: 494 + breath },
    far: { x: 604, y: 486 + breath },
    grip: 0.45,
  };
};

// From one pose to another.
export const mixPose = (a: Pose, b: Pose, k: number): Pose => {
  const point = (p: Point, q: Point) => ({ x: mix(p.x, q.x, k), y: mix(p.y, q.y, k) });
  const grips = (pose: Pose) => pose.grips ?? { near: pose.grip, far: pose.grip };
  return {
    hipX: mix(a.hipX, b.hipX, k),
    hipY: mix(a.hipY, b.hipY, k),
    lean: mix(a.lean, b.lean, k),
    head: mix(a.head, b.head, k),
    near: point(a.near, b.near),
    far: point(a.far, b.far),
    grip: mix(a.grip, b.grip, k),
    stance: k < 0.5 ? a.stance : b.stance,
    grips: { near: mix(grips(a).near, grips(b).near, k), far: mix(grips(a).far, grips(b).far, k) },
  };
};

const TORSO = points(
  [516, 134], [566, 114], [602, 130], [632, 166], [656, 211], [676, 251], [692, 272], [701, 293], [718, 324], [718, 324],
  [694, 348], [664, 363], [626, 371], [590, 365], [556, 354], [556, 354], [561, 330], [553, 300], [531, 266], [511, 230], [498, 194], [500, 158],
);
const TORSO_SHADE = points([500, 158], [522, 205], [552, 262], [590, 318], [640, 352], [700, 345], [626, 380], [540, 366], [540, 290], [490, 215]);
const TORSO_FOLDS = [
  points([556, 276], [580, 298], [612, 313], [652, 321]),
  points([574, 326], [588, 337], [603, 345]),
  points([592, 326], [612, 334], [636, 340]),
  points([612, 232], [640, 252], [674, 272]),
];

const TROUSERS_SHAPE = points(
  [558, 346], [530, 392], [503, 448], [501, 492], [505, 540], [505, 540], [570, 542], [570, 542], [572, 502], [571, 484], [588, 462], [633, 414],
  [633, 414], [654, 438], [700, 500], [722, 520], [752, 556], [752, 556], [800, 518], [800, 518], [772, 482], [756, 460], [742, 420], [726, 380], [712, 344], [690, 326],
);
const BACK_LEG = points([633, 414], [654, 438], [700, 500], [722, 520], [745, 548], [770, 532], [730, 490], [690, 430], [650, 380]);
const TROUSERS_FOLDS = [
  points([584, 382], [606, 396], [633, 414]),
  points([557, 443], [590, 430], [619, 416]),
  points([645, 407], [670, 424], [696, 441]),
  points([520, 474], [530, 505], [546, 532]),
  points([549, 478], [552, 488], [560, 494]),
  points([606, 370], [607, 380], [612, 387]),
  points([717, 504], [731, 511], [747, 512]),
];
const CUFFS = [
  points([499, 531], [535, 538], [572, 533], [572, 533], [571, 556], [540, 562], [501, 552], [501, 552]),
  points([741, 546], [774, 543], [795, 507], [795, 507], [810, 530], [792, 556], [757, 565], [757, 565]),
];
// Other things to wear below the waist.
const SHORTS = points(
  [558, 346], [530, 392], [500, 452], [500, 452], [540, 474], [582, 480], [582, 480], [608, 446], [633, 414],
  [633, 414], [660, 452], [688, 488], [688, 488], [732, 470], [764, 440], [764, 440], [742, 400], [726, 370], [712, 344], [690, 326],
);
const CALVES = [points([538, 456], [534, 510], [538, 562]), points([716, 448], [756, 506], [792, 560])];
const SKIRT = points(
  [558, 346], [528, 400], [500, 470], [484, 548], [484, 548], [560, 568], [650, 572], [744, 564], [816, 534], [816, 534], [786, 462], [748, 388], [712, 344], [690, 326],
);
const SKIRT_SHADE = points([640, 360], [672, 440], [690, 580], [830, 560], [800, 440], [720, 330]);
const SKIRT_FOLDS = [
  points([590, 384], [566, 460], [552, 548]), points([634, 390], [630, 470], [636, 556]), points([672, 384], [696, 460], [724, 548]),
];
const SHINS: [Point[], Point[]][] = [
  [points([516, 552], [522, 588], [526, 624]), points([560, 552], [557, 590], [556, 624])],
  [points([768, 556], [796, 586], [812, 606], [817, 628]), points([804, 536], [822, 572], [834, 594], [850, 617])],
];

// The same clothes on someone standing upright or sitting. The braced legs end where the boat
// picture has feet; these bring their own, for the boat without any.
const FOOT = points([574, 618], [568, 636], [544, 645], [522, 653], [526, 662], [570, 664], [608, 662], [616, 648], [611, 618]);
const STANDING = {
  trousers: points(
    [560, 336], [556, 400], [560, 480], [560, 556], [560, 556], [628, 558], [628, 558], [634, 490], [642, 430],
    [642, 430], [652, 490], [664, 554], [664, 554], [730, 548], [730, 548], [732, 470], [728, 400], [720, 340], [690, 326],
  ),
  skirt: points(
    [560, 336], [546, 410], [530, 490], [520, 556], [520, 556], [590, 574], [670, 574], [754, 556], [754, 556], [742, 470], [730, 390], [718, 340], [690, 326],
  ),
  trousersShade: points([642, 420], [652, 490], [660, 580], [740, 570], [740, 460], [700, 420]),
  skirtShade: points([652, 350], [672, 440], [684, 590], [780, 570], [760, 440], [720, 330]),
  trousersFolds: [points([600, 376], [622, 396], [642, 430]), points([572, 470], [592, 480], [612, 478]), points([676, 468], [696, 478], [718, 474])],
  skirtFolds: [points([590, 384], [576, 460], [568, 548]), points([640, 390], [640, 470], [642, 556]), points([684, 384], [700, 460], [712, 548])],
  cuffs: [
    points([556, 548], [594, 552], [632, 550], [632, 550], [630, 576], [594, 580], [558, 574], [558, 574]),
    points([660, 546], [698, 548], [734, 540], [734, 540], [734, 566], [700, 574], [662, 572], [662, 572]),
  ],
  // The far foot first, from the ankle in FOOT.
  feet: [{ x: 104, y: -8 }, { x: 0, y: 0 }],
  shin: 540,
};
const SITTING = {
  trousers: points(
    [805, 560], [810, 600], [786, 628], [730, 632], [670, 612], [634, 590], [634, 590], [626, 612], [626, 612], [552, 604], [552, 604],
    [556, 550], [570, 508], [594, 486], [630, 490], [690, 512], [750, 530],
  ),
  skirt: points(
    [805, 556], [812, 600], [794, 632], [720, 640], [660, 632], [632, 636], [632, 636], [590, 632], [544, 614], [544, 614],
    [550, 550], [568, 506], [594, 484], [630, 488], [690, 512], [750, 530],
  ),
  trousersShade: points([820, 590], [740, 606], [650, 570], [628, 620], [740, 650], [820, 640]),
  skirtShade: points([820, 580], [730, 596], [656, 590], [628, 650], [740, 660], [820, 640]),
  trousersFolds: [points([640, 552], [628, 572], [634, 590]), points([716, 560], [736, 572], [760, 572]), points([574, 540], [592, 548], [606, 546])],
  skirtFolds: [points([676, 524], [634, 560], [612, 624]), points([606, 502], [580, 550], [572, 612]), points([740, 552], [706, 580], [690, 622])],
  cuffs: [points([548, 594], [588, 602], [630, 602], [630, 602], [626, 626], [586, 630], [546, 618], [546, 618])],
  feet: [{ x: -52, y: -6 }, { x: -16, y: 0 }],
  shin: 590,
};

const NECK_SHAPE = points([506, 118], [518, 140], [520, 156], [534, 160], [552, 150], [570, 118], [570, 90], [530, 84]);
// Lines keep a readable weight when the figure is small.
const lineFor = (scale: number) => Math.max(3.8, 1.15 / scale);

// His closed hands once more, to go over the net and rope they hold. Wound up, the far
// hand is behind his body, so it is left alone.
export const drawGrip = (ctx: CanvasRenderingContext2D, pose: Pose, scale = 1) => {
  const { near: nearGrip, far: farGrip } = pose.grips ?? { near: pose.grip, far: pose.grip };
  if (Math.max(nearGrip, farGrip) <= CLOSED) return;
  const place = onBody(pose);
  ctx.save();
  const pen = createPen(ctx, lineFor(scale));
  if (pose.far.x < 500 && farGrip > CLOSED) {
    const { elbow, wrist } = arm(place(FAR_SHOULDER), pose.far);
    drawHand(pen, elbow, wrist, farGrip, 'far', SKIN_SHADE);
  }
  if (nearGrip > CLOSED) {
    const { elbow, wrist } = arm(place(NEAR_SHOULDER), pose.near);
    drawHand(pen, elbow, wrist, nearGrip, 'near', SKIN);
  }
  ctx.restore();
};

export const drawFisherman = (
  ctx: CanvasRenderingContext2D,
  pose: Pose,
  scale = 1,
  look: Look = FISHERMAN,
  // Someone on their lap, drawn under the near arm.
  onLap?: () => void,
) => {
  const { shirt, shirtShade } = look;
  const line = lineFor(scale);
  ctx.save();
  const pen = createPen(ctx, line);
  const { thin, fill, outline, shaded, limb } = pen;

  const drawArm = (shoulder: Point, target: Point, near: boolean) => {
    const { elbow, wrist } = arm(shoulder, target);
    const color = near ? SKIN : SKIN_SHADE;
    const cloth = near ? shirt : shirtShade;
    const along = (a: Point, b: Point, k: number) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) });
    // Rounds the elbow off a little.
    const round = along(along(shoulder, elbow, 0.86), along(elbow, wrist, 0.14), 0.5);
    limb(
      [shoulder, along(shoulder, elbow, 0.82), round, along(elbow, wrist, 0.2), along(elbow, wrist, 0.45), wrist],
      [20, 19, 19.5, 20, 18.5, 12.5],
      look.longSleeves ? cloth : color,
    );
    drawHand(pen, elbow, wrist, (near ? pose.grips?.near : pose.grips?.far) ?? pose.grip, near ? 'near' : 'far', color);

    // The sleeve. The near one runs into the shirt with no line across the shoulder.
    const top = along(shoulder, elbow, 0.1);
    const hem = along(shoulder, elbow, 0.56);
    const long = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y) || 1;
    const nx = -(elbow.y - shoulder.y) / long;
    const ny = (elbow.x - shoulder.x) / long;
    const side = (p: Point, w: number) => ({ x: p.x + nx * w, y: p.y + ny * w });
    const lip = { x: hem.x + (elbow.x - shoulder.x) * 0.035, y: hem.y + (elbow.y - shoulder.y) * 0.035 };
    const sleeve = [side(top, 28), side(hem, 29), side(hem, 29), lip, side(hem, -29), side(hem, -29), side(top, -28)];
    ctx.beginPath();
    ctx.arc(shoulder.x, shoulder.y, 27, 0, Math.PI * 2);
    ctx.fillStyle = cloth;
    ctx.fill();
    if (!near) {
      ctx.lineWidth = line;
      ctx.stroke();
    }
    fill(sleeve, cloth);
    outline(sleeve, false);
    outline([side(along(shoulder, elbow, 0.5), 8), side(along(shoulder, elbow, 0.3), 3)], false, thin);
    outline([side(along(shoulder, elbow, 0.47), -9), side(along(shoulder, elbow, 0.34), -12)], false, thin);
  };

  const body = onBody(pose);
  const all = (shape: Point[]) => shape.map(body);

  // The legs give with the hips; the ankles stay where the boat picture has them.
  const leg = (p: Point): Point => {
    const k = smooth(clamp((568 - p.y) / 210));
    const knee = Math.sin(Math.PI * clamp((580 - p.y) / 200));
    return { x: p.x + pose.hipX * k - knee * pose.hipY * 0.7, y: p.y + pose.hipY * k };
  };
  const legs = (shape: Point[]) => shape.map(leg);

  // Back to front.
  drawArm(body(FAR_SHOULDER), pose.far, false);

  if (pose.stance) {
    const set = pose.stance === 'standing' ? STANDING : SITTING;
    // Sitting, the legs stay put and only the back moves.
    const settle = (shape: Point[]) => (pose.stance === 'standing' ? legs(shape) : shape);
    const [wide, shade, folds] = look.wears === 'skirt'
      ? [set.skirt, set.skirtShade, set.skirtFolds]
      : [set.trousers, set.trousersShade, set.trousersFolds];
    set.feet.forEach(({ x, y }, i) => {
      const color = i ? SKIN : SKIN_SHADE;
      const at = (px: number, py: number) => ({ x: px + x, y: py + y });
      const foot = [at(574, set.shin), ...FOOT.map((p) => at(p.x, p.y)), at(611, set.shin)];
      // The far knee shows past the near one.
      if (!i && pose.stance === 'sitting') {
        const far = set.trousers.map((p) => ({ x: p.x - 34, y: p.y - 4 }));
        fill(far, look.legsShade);
        outline(far);
      }
      fill(foot, color);
      outline(foot, false);
    });
    fill(settle(wide), look.legs);
    shaded(settle(wide), settle(shade), look.legsShade);
    outline(settle(wide));
    for (const fold of folds) outline(settle(fold), false, thin);
    if (look.wears !== 'skirt') {
      for (const cuff of set.cuffs) {
        fill(cuff, look.legs);
        outline(cuff);
      }
    }
  } else {
    SHINS.forEach(([front, back]) => {
      fill([...legs(front), ...legs(back).reverse()], SKIN);
      outline(legs(front), false);
      outline(legs(back), false);
    });
    if (look.wears === 'shorts') for (const calf of CALVES) limb(legs(calf), [30, 27, 22], SKIN);
    const cloth = legs(look.wears === 'skirt' ? SKIRT : look.wears === 'shorts' ? SHORTS : TROUSERS_SHAPE);
    fill(cloth, look.legs);
    shaded(cloth, legs(look.wears === 'skirt' ? SKIRT_SHADE : BACK_LEG), look.legsShade);
    outline(cloth);
    const folds = { trousers: TROUSERS_FOLDS, shorts: TROUSERS_FOLDS.slice(0, 1), skirt: SKIRT_FOLDS }[look.wears];
    for (const fold of folds) outline(legs(fold), false, thin);
    if (look.wears === 'trousers') {
      for (const cuff of CUFFS) {
        fill(legs(cuff), look.legs);
        outline(legs(cuff));
      }
    }
  }

  const neck = body(NECK);
  const onHead = (p: Point) => turned(body(p), neck, pose.head);
  if (look.hat === 'salakot') drawHatBack(pen, onHead);

  const torso = all(TORSO);
  fill(torso, shirt);
  shaded(torso, all(TORSO_SHADE), shirtShade);
  outline(torso);
  for (const fold of TORSO_FOLDS) outline(all(fold), false, thin);

  fill(all(NECK_SHAPE), SKIN_SHADE);
  outline(all(points([512, 128], [518, 146], [522, 158], [536, 161], [553, 150], [569, 117], [571, 104], [566, 92])), false);

  drawHead(pen, onHead, look);
  onLap?.();

  drawArm(body(NEAR_SHOULDER), pose.near, true);
  ctx.restore();
};
