// People in the boats who have turned to the visitor: standing and waving, or sitting with a child.
// They share the size and the clothes of the figures seen from the side, in the units of the boat picture,
// around x 0. Their feet are down inside the hull, so what is below its edge is never seen.
import { drawFacingBack, drawFacingHead, even } from '@/lib/facing-head';
import { drawHand } from '@/lib/fisherman-hands';
import { drawHatBack, drawHead } from '@/lib/fisherman-head';
import { clamp, createPen, INK, mix, points, SKIN, SKIN_SHADE, smooth, type Pen, type Point } from '@/lib/ink';
import { BLACK_HAIR, type Look } from '@/lib/people';

const UPPER = 122;
const FORE = 118;
const SHOULDER = { x: 82, y: 192 };
// How much lower someone sits than stands.
const SEAT = 212;

const TORSO = even(
  [0, 172], [24, 164], [36, 150], [36, 150], [66, 160], [90, 180], [94, 198], [85, 238], [77, 292], [82, 364], [82, 364], [40, 374], [0, 376],
);
const TORSO_SHADE = points([-110, 160], [-64, 190], [-54, 280], [-60, 390], [-120, 390]);
const TORSO_FOLDS = [points([-62, 336], [-34, 348], [2, 350]), points([76, 262], [60, 274], [40, 279]), points([70, 316], [54, 334], [30, 342])];
const NECK = even([0, 104], [23, 106], [24, 140], [36, 150], [24, 164], [0, 172]);

const TROUSERS = points(
  [-78, 346], [-85, 500], [-80, 700], [-80, 700], [-15, 700], [-15, 700], [0, 436], [0, 436],
  [15, 700], [15, 700], [80, 700], [80, 700], [85, 500], [78, 346], [78, 346], [-78, 346],
);
const SHORTS = points(
  [-78, 346], [-88, 430], [-92, 512], [-92, 512], [-10, 518], [-10, 518], [0, 436], [0, 436],
  [10, 518], [10, 518], [92, 512], [92, 512], [88, 430], [78, 346], [78, 346], [-78, 346],
);
const LEG_SHADE = points([-110, 340], [-58, 400], [-56, 710], [-110, 710]);
const LEG_FOLDS = [points([-34, 412], [-16, 426], [0, 436]), points([34, 408], [16, 424], [0, 436]), points([-66, 540], [-48, 548], [-32, 546]), points([36, 552], [52, 556], [68, 548])];
const SKIRT = even([0, 340], [72, 342], [92, 450], [114, 700], [114, 700], [0, 706]);
const SKIRT_FOLDS = [points([-44, 392], [-58, 500], [-66, 680]), points([-4, 400], [-2, 520], [-8, 680]), points([40, 392], [54, 500], [62, 680])];
// A lap, with the knees toward us.
const LAP = even([0, 548], [62, 540], [98, 566], [116, 612], [112, 706], [112, 706], [0, 710]);
const LAP_FOLDS = [points([-88, 596], [-62, 582], [-36, 596]), points([88, 596], [62, 582], [36, 596]), points([-2, 612], [-4, 640], [0, 690])];

// ---- Arms

type Arm = { shoulder: Point; elbow: Point; wrist: Point };

// An arm at the left of the picture, from how far each part is lifted: 0 hangs down, 90 points out, 180 is straight up.
const lifted = (upper: number, fore: number): Arm => {
  const [a, b] = [upper, fore].map((degrees) => (degrees * Math.PI) / 180);
  const shoulder = { x: -SHOULDER.x, y: SHOULDER.y };
  const elbow = { x: shoulder.x - UPPER * Math.sin(a), y: shoulder.y + UPPER * Math.cos(a) };
  return { shoulder, elbow, wrist: { x: elbow.x - FORE * Math.sin(b), y: elbow.y + FORE * Math.cos(b) } };
};

// The arm that waves, every eight seconds: up from the shoulder and the elbow, to and fro beside
// the head with the hand following a little late, and slowly down again.
export const wavingArm = (time: number) => {
  const at = ((time % 8) + 8) % 8;
  const up = (from: number, to: number) => smooth(clamp((at - from) / 1.05)) * (1 - smooth(clamp((at - to) / 1.15)));
  const fore = up(0, 4.85);
  const beat = (at - 0.8) * Math.PI * 2 * 1.15;
  const strength = smooth(clamp((at - 0.7) / 0.6)) * (1 - smooth(clamp((at - 4.3) / 0.7)));
  const swing = Math.sin(beat) * strength;
  return {
    ...lifted(mix(10, 60, up(0.12, 4.75)) + 2 * swing, mix(4, 172, fore) + 14 * swing),
    grip: 0.45 * (1 - fore),
    flex: -0.2 * Math.cos(beat) * strength,
  };
};

const along = (a: Point, b: Point, k: number) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k) });

// `over` is for an arm in front of the body, whose sleeve runs into the shirt.
const drawArm = (pen: Pen, look: Look, { shoulder, elbow, wrist }: Arm, hand: { side: 'near' | 'far'; grip: number; flex?: number }, over = false) => {
  const { ctx, line, thin, fill, outline, limb } = pen;
  const round = along(along(shoulder, elbow, 0.86), along(elbow, wrist, 0.14), 0.5);
  limb(
    [shoulder, along(shoulder, elbow, 0.82), round, along(elbow, wrist, 0.2), along(elbow, wrist, 0.45), wrist],
    [20, 19, 19.5, 20, 18.5, 12.5],
    look.longSleeves ? look.shirt : SKIN,
  );
  drawHand(pen, elbow, wrist, hand.grip, hand.side, SKIN, hand.flex);

  const long = Math.hypot(elbow.x - shoulder.x, elbow.y - shoulder.y) || 1;
  const [nx, ny] = [-(elbow.y - shoulder.y) / long, (elbow.x - shoulder.x) / long];
  const side = (p: Point, w: number) => ({ x: p.x + nx * w, y: p.y + ny * w });
  const [top, hem, lip] = [0.1, 0.56, 0.595].map((k) => along(shoulder, elbow, k));
  const sleeve = [side(top, 28), side(hem, 29), side(hem, 29), lip, side(hem, -29), side(hem, -29), side(top, -28)];
  ctx.beginPath();
  ctx.arc(shoulder.x, shoulder.y, 27, 0, Math.PI * 2);
  ctx.fillStyle = look.shirt;
  ctx.fill();
  ctx.lineWidth = line;
  if (over) {
    ctx.beginPath();
    ctx.arc(shoulder.x, shoulder.y, 27, -Math.PI * 0.62, 0.1);
  }
  ctx.stroke();
  fill(sleeve, look.shirt);
  outline(sleeve, false);
  outline([side(along(shoulder, elbow, 0.5), 8), side(along(shoulder, elbow, 0.3), 3)], false, thin);
};

const mirrored = (ctx: CanvasRenderingContext2D, paint: () => void) => {
  ctx.save();
  ctx.scale(-1, 1);
  paint();
  ctx.restore();
};

// ---- The child

const PIGTAILS = [1, -1].map((side) => points([side * 28, 412], [side * 46, 414], [side * 54, 436], [side * 46, 460], [side * 46, 460], [side * 36, 440]));
const CHILD_FACE = even([0, 402], [22, 408], [33, 432], [30, 456], [16, 473], [0, 477]);
const CHILD_HAIR = even([0, 392], [24, 397], [38, 418], [38, 444], [38, 444], [30, 428], [16, 416], [0, 422]);
const DRESS = even([0, 480], [20, 479], [32, 492], [32, 540], [46, 612], [46, 612], [0, 618]);

const drawChild = (pen: Pen, time: number) => {
  const { fill, outline, limb } = pen;
  const both = (shape: Point[], color: string) => {
    fill(shape, color);
    outline(shape);
  };
  for (const side of [-1, 1]) limb(points([side * 18, 600], [side * 21, 636], [side * 23, 654]), [12, 11, 13], SKIN);
  // She waves in her own time.
  const at = (time + 3) % 7;
  const up = smooth(clamp(at / 0.9)) * (1 - smooth(clamp((at - 3.6) / 1)));
  const swing = 8 * up * up * Math.sin(at * Math.PI * 2.4);
  limb(points([26, 498], [42, 526], [30, 552]), [11, 10, 9], SKIN);
  both(DRESS, '#e3a526');
  limb(points([-25, 498], [mix(-42, -56, up), mix(528, 512, up)], [mix(-34, -68, up) + swing, mix(556, 468, up)]), [11, 10, 10.5], SKIN);
  for (const tail of PIGTAILS) both(tail, BLACK_HAIR);
  both(CHILD_FACE, SKIN);
  both(CHILD_HAIR, BLACK_HAIR);
};

// ---- The figure

type Turn = {
  // How far the head is turned to the visitor (1) from the side (0).
  face?: number;
  // To the side, it looks past the arm that waves, or the other way.
  other?: boolean;
};

export const drawFacing = (ctx: CanvasRenderingContext2D, look: Look, does: 'wave' | 'hold', scale: number, time: number, { face = 1, other }: Turn = {}) => {
  const pen = createPen(ctx, Math.max(3.8, 1.15 / scale));
  const { fill, outline, shaded, thin, limb } = pen;
  const sits = does === 'hold';
  const breath = Math.sin(time * 1.5);
  // Turning, the head narrows from one side and widens again from the other.
  const toUs = face > 0.5;
  const narrow = mix(0.6, 1, Math.abs(face * 2 - 1));
  const way = other ? -1 : 1;
  const onHead = ({ x, y }: Point) => (toUs ? { x: x * narrow, y } : { x: ((x - 537) * narrow - 4) * way, y });

  ctx.save();
  // The women and the young ones are a little shorter.
  const tall = look.hair === 'long' || look.hair === 'ponytail' ? 0.94 : look.wears === 'shorts' ? 0.95 : 1;
  ctx.translate(0, 700 * (1 - tall));
  ctx.scale(tall, tall);
  if (sits) {
    fill(LAP, look.legs);
    shaded(LAP, points([-130, 530], [-86, 580], [-78, 720], [-130, 720]), look.legsShade);
    outline(LAP);
    for (const fold of LAP_FOLDS) outline(fold, false, thin);
  } else {
    if (look.wears === 'shorts') for (const side of [-1, 1]) limb(points([side * 50, 480], [side * 52, 590], [side * 48, 700]), [30, 27, 22], SKIN);
    const [shape, folds] = look.wears === 'skirt' ? [SKIRT, SKIRT_FOLDS] : look.wears === 'shorts' ? [SHORTS, LEG_FOLDS.slice(0, 2)] : [TROUSERS, LEG_FOLDS];
    fill(shape, look.legs);
    shaded(shape, LEG_SHADE, look.legsShade);
    outline(shape);
    for (const fold of folds) outline(fold, false, thin);
  }

  // From the hips up they sway a little, and the head a little more.
  ctx.save();
  ctx.translate(0, (sits ? SEAT : 0) + 360);
  ctx.rotate(0.009 * Math.sin(time * 0.7));
  ctx.translate(0, -360 + breath);
  const nod = (paint: () => void) => {
    ctx.save();
    ctx.translate(0, 140);
    ctx.rotate(0.035 * Math.sin(time * 0.6 + 1));
    ctx.translate(0, -140);
    paint();
    ctx.restore();
  };
  nod(() => {
    if (toUs) drawFacingBack(pen, onHead, look);
    else if (look.hat === 'salakot') drawHatBack(pen, onHead);
  });
  if (!sits) {
    const { grip, flex, ...arm } = wavingArm(time);
    drawArm(pen, look, arm, { side: 'far', grip, flex });
    const { shoulder, elbow, wrist } = lifted(9 + breath * 0.4, 5 + breath * 0.6);
    const across = ({ x, y }: Point) => ({ x: -x, y });
    drawArm(pen, look, { shoulder: across(shoulder), elbow: across(elbow), wrist: across(wrist) }, { side: 'near', grip: 0.5 });
  }
  fill(TORSO, look.shirt);
  shaded(TORSO, TORSO_SHADE, look.shirtShade);
  outline(TORSO);
  for (const fold of TORSO_FOLDS) outline(fold, false, thin);
  fill(NECK, SKIN_SHADE);
  outline(NECK);
  nod(() => (toUs ? drawFacingHead : drawHead)(pen, onHead, look));
  ctx.restore();

  if (sits) {
    drawChild(pen, time);
    // Her arms close round the child.
    const arm = {
      shoulder: { x: SHOULDER.x, y: SHOULDER.y + SEAT + breath },
      elbow: { x: 116, y: 522 + breath },
      wrist: { x: 50, y: 566 },
    };
    mirrored(ctx, () => drawArm(pen, look, arm, { side: 'near', grip: 0.5 }, true));
    drawArm(pen, look, arm, { side: 'near', grip: 0.5 }, true);
  }
  ctx.strokeStyle = INK;
  ctx.restore();
};
