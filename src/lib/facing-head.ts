// Heads turned to the visitor, for everyone in the boats. The face stays blank, as from the side.
// Points are laid out around the middle of the face, with the chin at y 131; `place` moves them to the figure.
import { mix, points, SKIN, STRAW, INK, type Pair, type Pen, type Point } from '@/lib/ink';
import type { Look } from '@/lib/people';

type Place = (p: Point) => Point;

// A shape that is the same on both sides, from its right half: from the top round to the bottom.
export const even = (...half: Pair[]): Point[] =>
  points(...half, ...half.slice().reverse().filter(([x]) => x).map(([x, y]): Pair => [-x, y]));

const FACE = even([0, 14], [34, 24], [49, 56], [47, 86], [37, 111], [19, 127], [0, 131]);
const EARS = [1, -1].map((side) => points([side * 45, 70], [side * 55, 66], [side * 60, 78], [side * 55, 94], [side * 45, 98]));
const SHORT = even([0, -8], [32, -3], [52, 20], [56, 52], [51, 80], [51, 80], [44, 62], [38, 44], [20, 36], [0, 40]);
// Parted in the middle and falling in front of the shoulders.
const LONG = even([0, -8], [34, -2], [56, 26], [62, 80], [66, 140], [62, 192], [62, 192], [48, 170], [48, 116], [45, 66], [26, 36], [0, 18]);
const LONG_BACK = even([0, 0], [48, 10], [66, 70], [74, 160], [72, 226], [72, 226], [30, 236], [0, 232]);
const TAIL = points([40, 6], [70, 22], [84, 66], [80, 116], [64, 156], [64, 156], [58, 110], [46, 60]);
const BEARD = even([0, 100], [24, 97], [40, 84], [49, 62], [49, 62], [50, 98], [36, 130], [16, 146], [0, 150]);

const PEAK = { x: 0, y: -24 };
const BRIM = points([-108, 50], [-58, 60], [0, 63], [58, 60], [108, 50]);
const RIBS = [0.12, 0.31, 0.5, 0.69, 0.88].map((u) => {
  const foot = { x: mix(-108, 108, u), y: 63 - 13 * (2 * u - 1) ** 2 };
  return points([mix(PEAK.x, foot.x, 0.2), mix(PEAK.y, foot.y, 0.2)], [mix(PEAK.x, foot.x, 0.9), mix(PEAK.y, foot.y, 0.9)]);
});
const RINGS = [0.36, 0.62, 0.9].map((k) => BRIM.map((p) => ({ x: mix(PEAK.x, p.x, k), y: mix(PEAK.y, p.y, k) })));
const STRAP = points([-45, 58], [-41, 92], [-24, 122], [0, 135], [24, 122], [41, 92], [45, 58]);

const CAP = even([0, -22], [34, -14], [55, 14], [58, 44], [58, 44], [0, 38]);
const CAP_PEAK = even([0, 34], [40, 36], [66, 52], [66, 52], [46, 70], [0, 78]);
const SUN_CROWN = even([0, -36], [30, -31], [50, -8], [54, 38], [54, 38], [0, 44]);
const SUN_BAND = even([0, 14], [53, 9], [53, 9], [56, 40], [56, 40], [0, 46]);
const SUN_BRIM = even([0, 34], [64, 34], [128, 50], [128, 50], [70, 60], [0, 64]);

const both = ({ fill, outline }: Pen, place: Place, shape: Point[], color = SKIN, width?: number) => {
  fill(shape.map(place), color);
  outline(shape.map(place), true, width);
};

// The hair that hangs behind the shoulders.
export const drawFacingBack = (pen: Pen, place: Place, look: Look) => {
  if (look.hair === 'long') both(pen, place, LONG_BACK, look.hairColor);
  if (look.hair === 'ponytail') both(pen, place, TAIL, look.hairColor);
};

export const drawFacingHead = (pen: Pen, place: Place, look: Look) => {
  const { outline, limb, line, thin } = pen;
  const small = line > 5;
  for (const ear of EARS) both(pen, place, ear, SKIN, small ? thin : line);
  both(pen, place, FACE);
  if (look.beard) both(pen, place, BEARD, look.hairColor);
  both(pen, place, look.hair === 'long' ? LONG : SHORT, look.hairColor);
  if (look.hat === 'cap') {
    both(pen, place, CAP, look.hatColor);
    both(pen, place, CAP_PEAK, look.hatColor);
  }
  if (look.hat === 'sun') {
    both(pen, place, SUN_CROWN, STRAW);
    both(pen, place, SUN_BAND, look.hatColor);
    both(pen, place, SUN_BRIM, STRAW);
  }
  if (look.hat !== 'salakot') return;
  if (small) outline(STRAP.map(place), false, thin);
  else limb(STRAP.map(place), STRAP.map(() => 4.5), STRAW);
  const crown = [PEAK, PEAK, BRIM[0], ...BRIM, BRIM[BRIM.length - 1]].map(place);
  pen.fill(crown, STRAW);
  pen.ctx.strokeStyle = INK;
  RIBS.forEach((rib, i) => (!small || i % 2 === 0) && outline(rib.map(place), false, thin * 0.7));
  RINGS.forEach((ring, i) => (!small || i === 1) && outline(ring.map(place), false, thin * 0.7));
  outline(crown);
};
