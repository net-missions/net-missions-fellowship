// The fisherman's head and hat, and those of the others out fishing, facing left. Points are in the units of the boat picture;
// `place` moves them to where his head is.
import { INK, mix, points, SKIN, STRAW, STRAW_SHADE, type Pen, type Point } from '@/lib/ink';
import { BLACK_HAIR, FISHERMAN, type Look } from '@/lib/people';

type Place = (p: Point) => Point;

// The face is left blank, as in the original drawing: only the brow, nose and chin show, in
// the outline. It runs from the forehead down to the chin, then back along the jaw to the ear.
const FACE = points(
  [484, 44], [481, 54], [477, 63], [479, 74], [477, 83], [472, 92], [474, 97], [478, 100], [480, 111], [484, 125], [490, 132], [500, 135],
  [512, 132], [525, 121], [535, 105], [541, 88], [547, 60], [516, 34],
);
// Sideburn, round behind the ear, and down to the nape.
const HAIR = points(
  [520, 50], [523, 65], [529, 75], [531, 89], [531, 89], [538, 80], [550, 88], [552, 102], [561, 114], [577, 122], [577, 122],
  [584, 103], [585, 84], [572, 56],
);
const EAR = points([544, 85], [550, 77], [558, 79], [560, 88], [555, 98], [548, 104], [542, 101]);
const EAR_FOLD = points([548, 87], [553, 84], [555, 89], [550, 96]);
// A band down in front of the ear that narrows along the jaw and ends under the chin.
const STRAP = points(
  [542, 62], [539, 86], [532, 105], [521, 120], [508, 131], [496, 135], [496, 135],
  [512, 135], [526, 125], [537, 109], [545, 88], [548, 62], [548, 62],
);

const PEAK = { x: 545, y: 2 };
const BRIM = points([422, 49], [466, 52], [520, 64], [572, 84], [620, 107]);
const HAT_UNDER = points([422, 49], [430, 62], [452, 76], [486, 88], [530, 100], [580, 112], [612, 112], [620, 107], [570, 70], [500, 50]);

const onBrim = (u: number): Point => {
  const s = u * (BRIM.length - 1);
  const i = Math.min(BRIM.length - 2, Math.floor(s));
  return { x: mix(BRIM[i].x, BRIM[i + 1].x, s - i), y: mix(BRIM[i].y, BRIM[i + 1].y, s - i) };
};
const HAT_RIBS = [0.16, 0.3, 0.44, 0.58, 0.72, 0.86].map((u) => {
  const foot = onBrim(u);
  return points([mix(PEAK.x, foot.x, 0.2), mix(PEAK.y, foot.y, 0.2)], [mix(PEAK.x, foot.x, 0.86), mix(PEAK.y, foot.y, 0.86)]);
});
const HAT_RIM = BRIM.map((p) => ({ x: mix(PEAK.x, p.x, 0.92), y: mix(PEAK.y, p.y, 0.92) }));
const HAT_RINGS = [0.36, 0.58, 0.79].map((k) =>
  [0.05, 0.27, 0.5, 0.73, 0.95].map((u) => ({ x: mix(PEAK.x, onBrim(u).x, k), y: mix(PEAK.y, onBrim(u).y, k) })),
);

// Without the hat: hair over the crown, and what hangs behind it.
const CROWN = points(
  [482, 48], [486, 24], [508, 4], [544, -4], [578, 10], [594, 42], [592, 78], [584, 104], [577, 122], [577, 122],
  [561, 114], [552, 102], [550, 88], [538, 80], [531, 89], [531, 89], [529, 74], [522, 58], [504, 50],
);
const LONG_HAIR = points(
  [572, 8], [600, 40], [606, 90], [622, 140], [634, 196], [622, 244], [622, 244], [596, 240], [572, 222], [572, 222], [566, 170], [560, 120], [548, 84],
);
const LOCKS = [points([590, 60], [592, 120], [606, 180], [608, 232]), points([574, 80], [576, 130], [588, 190], [590, 228])];
const PONYTAIL = points([582, 26], [618, 24], [646, 56], [652, 108], [634, 158], [634, 158], [622, 112], [606, 78], [584, 60]);
const BEARD = points([482, 108], [476, 122], [484, 148], [500, 156], [520, 144], [538, 116], [543, 94], [543, 94], [530, 104], [512, 112], [496, 106]);

const CAP = points([480, 46], [482, 20], [506, -4], [544, -12], [580, 2], [597, 38], [597, 50], [597, 50], [540, 40]);
const CAP_PEAK = points([506, 42], [470, 38], [434, 50], [426, 60], [426, 60], [466, 62], [504, 54]);
const SUN_CROWN = points([492, 42], [498, 6], [520, -14], [558, -16], [584, 0], [594, 46], [594, 46], [544, 52]);
const SUN_BAND = points([491, 26], [540, 34], [592, 28], [592, 28], [595, 48], [544, 56], [490, 46], [490, 46]);
const SUN_BRIM = points([414, 62], [452, 44], [520, 42], [592, 44], [650, 62], [668, 78], [668, 78], [600, 72], [520, 64], [454, 68]);

// A bare head, or one under a cap or a sun hat.
const drawOtherHead = (pen: Pen, place: Place, look: Look) => {
  const { fill, outline, line, thin } = pen;
  const small = line > 5;
  const both = (shape: Point[], color: string, width = line) => {
    fill(shape.map(place), color);
    outline(shape.map(place), true, width);
  };
  both(FACE, SKIN);
  if (look.hair === 'long') {
    both(LONG_HAIR, look.hairColor);
    if (!small) LOCKS.forEach((lock) => outline(lock.map(place), false, thin));
  }
  if (look.hair === 'ponytail') both(PONYTAIL, look.hairColor);
  if (look.hair === 'bun') {
    const knot = place({ x: 604, y: 74 });
    pen.limb([knot, knot], [20, 20], look.hairColor);
  }
  both(CROWN, look.hairColor);
  if (look.beard) both(BEARD, look.hairColor);
  both(EAR, SKIN, small ? thin : line);
  if (look.hat === 'cap') {
    both(CAP, look.hatColor);
    both(CAP_PEAK, look.hatColor);
  }
  if (look.hat === 'sun') {
    both(SUN_CROWN, STRAW);
    both(SUN_BAND, look.hatColor);
    both(SUN_BRIM, STRAW);
  }
};

// The far side of the brim, behind his head and shoulders.
export const drawHatBack = ({ fill, outline }: Pen, place: Place) => {
  const head = (shape: Point[]) => shape.map(place);
  fill(head(HAT_UNDER), STRAW_SHADE);
  outline(head(HAT_UNDER));
};

export const drawHead = (pen: Pen, place: Place, look: Look = FISHERMAN) => {
  if (look.hat !== 'salakot') {
    drawOtherHead(pen, place, look);
    return;
  }
  const { fill, outline, line, thin } = pen;
  const head = (shape: Point[]) => shape.map(place);
  // On a phone the line is thick for the size of his head, so the small strokes are left out.
  const small = line > 5;

  fill(head(FACE), SKIN);
  outline(head(FACE));
  fill(head(HAIR), BLACK_HAIR);
  outline(head(HAIR));
  fill(head(EAR), SKIN);
  outline(head(EAR), true, small ? thin : line);
  if (!small) outline(head(EAR_FOLD), false, thin);

  fill(head(STRAP), small ? INK : STRAW);
  outline(head(STRAP), true, small ? thin * 0.5 : thin);

  const crown = head([PEAK, PEAK, ...BRIM.slice(0, 1), ...BRIM, ...BRIM.slice(-1)]);
  fill(crown, STRAW);
  // Fewer canes on a phone, where they would run together.
  HAT_RIBS.forEach((rib, i) => (!small || i % 2 === 0) && outline(head(rib), false, thin * 0.7));
  HAT_RINGS.forEach((ring, i) => (!small || i === 1) && outline(head(ring), false, thin * 0.7));
  if (!small) outline(head(HAT_RIM), false, thin);
  outline(crown);
};
