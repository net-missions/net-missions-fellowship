// The fisherman's hands, drawn at the end of his forearms.
// Each hand is laid out pointing along x from the wrist, with the thumb toward positive y.
// The open hands are traced from the original illustration.
import { clamp, mix, points, smooth, type Pair, type Pen, type Point } from '@/lib/ink';

// From the wrist to the middle of the closed hand, where the net and rope are held.
export const PALM = 32;
// The grip above which the hand is a fist.
export const CLOSED = 0.7;

// The edge of the hand meets the edge of the forearm here, so the two run on as one line.
const WRIST_TOP: Pair[] = [[-8, 13.2], [0, 12.7]];
const WRIST_BOTTOM: Pair[] = [[0, -12.7], [-8, -13.2]];

// The furthest the wrist bends, in radians.
const MOST_TILT = 0.2;

// ---- Open hands

// A finger runs from the web on its thumb side, round the tip, to the next web.
// It folds about `base`, and `turn` is how many degrees it swings to close up with the others.
type Finger = { base: Pair; turn: number; long: number; edge: Pair[] };
type OpenHand = { top: Pair[]; fingers: Finger[]; webs: Pair[]; bottom: Pair[]; creases: Pair[][] };

const OPEN: Record<'near' | 'far', OpenHand> = {
  // The back of the hand.
  near: {
    top: [...WRIST_TOP, [5, 14.2], [11, 19.5], [21, 25]],
    fingers: [
      { base: [26, 20], turn: -16, long: 0.85, edge: [[33, 28], [43, 32], [49, 35], [53, 34], [52, 29], [48, 24], [42, 20]] },
      { base: [42, 9], turn: -8, long: 0.5, edge: [[49, 14.4], [66, 12], [81, 9], [87, 5], [85, 1], [78, -0.5], [64, 1]] },
      { base: [45, -5], turn: 4, long: 0.44, edge: [[64, -5.6], [77, -11], [84, -16], [86, -20.5], [81, -23], [74, -21], [60, -15]] },
      { base: [41, -16], turn: 12, long: 0.44, edge: [[57, -19], [70, -26.5], [75, -32], [72, -36], [66, -34.5], [53, -27]] },
      { base: [35, -24], turn: 20, long: 0.5, edge: [[47, -29], [55, -37], [56, -42], [50.5, -43.5], [41, -37], [32, -28.5]] },
    ],
    webs: [[34, 17], [48, 1], [44, -11], [39, -21]],
    bottom: [[20, -22], [7, -17], ...WRIST_BOTTOM],
    creases: [],
  },
  // The palm.
  far: {
    top: [...WRIST_TOP, [4, 14.4], [9, 19], [17, 25], [25, 28]],
    fingers: [
      { base: [30, 22], turn: -24, long: 0.9, edge: [[33, 31], [40, 36], [44, 38.5], [47, 35], [44, 29], [40, 24]] },
      { base: [42, 14], turn: -10, long: 0.5, edge: [[45, 19], [59, 20], [71, 20.5], [79, 20], [82, 16], [79, 13], [70, 12], [58, 11]] },
      { base: [47, 3], turn: 0, long: 0.44, edge: [[59, 7], [72, 3.5], [83, -1], [87, -6], [82, -10], [69, -8], [55, -5]] },
      { base: [44, -9], turn: 8, long: 0.44, edge: [[54, -5.5], [65, -11], [74.5, -16.5], [77, -22], [72, -24.5], [63, -21.5], [51, -16]] },
      { base: [38, -18], turn: 16, long: 0.5, edge: [[48, -20], [56, -27.5], [59.5, -33], [56, -36.5], [49.5, -34], [42, -26.5]] },
    ],
    webs: [[34, 19], [48, 8], [47, -3], [41, -14]],
    bottom: [[35, -20], [27, -19], [17, -18.5], [8, -16], ...WRIST_BOTTOM],
    creases: [[[34, 19], [28, 14], [26, 7], [20, 2], [12, -1]], [[37, 8], [35, 0], [30, -10]]],
  },
};

// Folds a finger by `k`, seen end on: it gets shorter but no thinner.
const folded = ({ base, turn, long, edge }: Finger, k: number): Pair[] => {
  const tip = edge[Math.floor(edge.length / 2)];
  const reach = Math.hypot(tip[0] - base[0], tip[1] - base[1]);
  const [ux, uy] = [(tip[0] - base[0]) / reach, (tip[1] - base[1]) / reach];
  const swing = (turn * k * Math.PI) / 180;
  const [vx, vy] = [ux * Math.cos(swing) - uy * Math.sin(swing), ux * Math.sin(swing) + uy * Math.cos(swing)];
  return edge.map(([x, y]) => {
    const along = ((x - base[0]) * ux + (y - base[1]) * uy) * mix(1, long, k);
    const across = (y - base[1]) * ux - (x - base[0]) * uy;
    return [base[0] + along * vx - across * vy, base[1] + along * vy + across * vx];
  });
};

// Lays out the points of a hand, bending it at the wrist.
type Place = (edge: Pair[]) => Point[];
const bentBy = (tilt: number): Place => (edge) =>
  points(...edge.map(([x, y]): Pair => {
    const a = tilt * smooth(clamp((x + 4) / 20));
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  }));

const drawOpen = ({ fill, outline, line, thin }: Pen, place: Place, hand: OpenHand, k: number, color: string) => {
  const edge = [...hand.top];
  hand.fingers.forEach((finger, i) => {
    edge.push(...folded(finger, k));
    const web = hand.webs[i];
    if (web) edge.push(web, web);
  });
  edge.push(...hand.bottom);
  paint(fill, outline, place(edge), color);
  if (line < 5) for (const crease of hand.creases) outline(place(crease), false, thin);
};

// ---- Closed hands

type Part = Pair[];
const FIST: Record<'near' | 'far', { hand: Part; fingers: Part[]; thumb: Part; creases: Part[] }> = {
  // The back of the hand, with the knuckles along the front.
  near: {
    hand: [
      ...WRIST_TOP, [7, 14.3], [15, 19.5], [28, 20], [43, 17], [51, 14], [54, 9], [49, 3.5], [49, 3.5],
      [54.5, 1.5], [55.5, -3.5], [49, -7.5], [49, -7.5], [53.5, -9.5], [53, -14.5], [46, -17], [46, -17],
      [48.5, -19.5], [46, -24.5], [38, -25.5], [31, -22.5], [31, -22.5], [21, -21], [9, -16.5], ...WRIST_BOTTOM,
    ],
    fingers: [],
    thumb: [[7, 14.3], [15, 19.5], [26, 25], [37, 25], [45, 20.5], [48.5, 14.5], [45, 11], [38, 13.5], [30, 14.5], [22, 11]],
    creases: [[[49, 3.5], [40, 4], [32, 2]], [[49, -7.5], [40, -6.5], [31, -7.5]], [[46, -17], [39, -15.5], [31, -16]]],
  },
  // The palm side: the fingers wrap round and back toward the wrist, with the thumb over them.
  far: {
    hand: [...WRIST_TOP, [6, 14.4], [13, 19.5], [25, 20.5], [38, 19], [44, 10], [46, -8], [40, -20], [30, -22], [18, -20], [7, -15.5], ...WRIST_BOTTOM],
    fingers: [
      [[24, -14], [33, -14.5], [42, -14.5], [47.5, -18.5], [45, -24], [36, -25.5], [26, -23], [21, -18]],
      [[22, -4], [33, -4], [45, -4], [51.5, -9], [48, -14.5], [36, -15], [23, -14], [18, -9]],
      [[25, 6], [34, 7], [46, 7], [53, 1.5], [49, -4], [36, -4.5], [24, -4.5], [19, 1]],
      [[28, 18], [36, 19.5], [45, 18.5], [51.5, 12.5], [48, 7], [38, 6.5], [30, 7], [26, 12]],
    ],
    thumb: [[6, 14.4], [13, 19.5], [23, 22], [32, 18.5], [40, 10.5], [44, 3.5], [41, -0.5], [35, 2.5], [28, 8], [20, 9], [14, 5.5]],
    creases: [],
  },
};

const drawFist = ({ fill, outline, line, thin }: Pen, place: Place, side: 'near' | 'far', color: string) => {
  const { hand, fingers, thumb, creases } = FIST[side];
  // On a small screen the lines inside the hand are lighter than its edge, or they would run together.
  const inner = line < 5 ? line : thin;
  paint(fill, outline, place(hand), color);
  for (const finger of fingers) outline(place(finger));
  for (const finger of fingers) {
    fill(place(finger), color);
    outline(place(finger), true, inner);
  }
  for (const crease of creases) outline(place(crease), false, Math.min(inner, line * 0.8));
  paint(fill, outline, place(thumb), color, side === 'far' ? inner : line);
};

// Colours a shape and inks its edge, leaving it open between its first and last points.
const paint = (fill: Pen['fill'], outline: Pen['outline'], edge: Point[], color: string, width?: number) => {
  fill([edge[0], ...edge, edge[edge.length - 1]], color);
  outline(edge, false, width);
};

// `grip` is 0 for an open hand and 1 for a closed one. `flex` bends it at the wrist.
export const drawHand = (pen: Pen, elbow: Point, wrist: Point, grip: number, side: 'near' | 'far', color: string, flex = 0) => {
  const { ctx } = pen;
  ctx.save();
  ctx.translate(wrist.x, wrist.y);
  ctx.rotate(Math.atan2(wrist.y - elbow.y, wrist.x - elbow.x));
  // What he grips hangs straight down, so the closed hand turns a little toward level.
  const slope = Math.atan2(elbow.y - wrist.y, elbow.x - wrist.x);
  const place = bentBy(-Math.min(MOST_TILT, Math.max(-MOST_TILT, slope * 0.35)) * grip + flex);
  if (grip > CLOSED) drawFist(pen, place, side, color);
  else drawOpen(pen, place, OPEN[side], smooth(clamp(grip / CLOSED)), color);
  ctx.restore();
};
