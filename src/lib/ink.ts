// The drawing kit of the fisherman: one ink line, flat colours, soft curves.
export type Point = { x: number; y: number };
export type Pair = readonly [number, number];

export const INK = '#0b1722';
export const SKIN = '#bf8258';
export const SKIN_SHADE = '#a66c45';
export const SHIRT = '#c41212';
export const SHIRT_SHADE = '#a00d0f';
export const TROUSERS = '#9db9c8';
export const TROUSERS_SHADE = '#86a5b6';
export const STRAW = '#ecd3a0';
export const STRAW_SHADE = '#cfae74';

export const clamp = (n: number) => Math.min(1, Math.max(0, n));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const smooth = (n: number) => n * n * (3 - 2 * n);

// A soft curve through the points. A point given twice in a row makes a corner.
export const trace = (ctx: CanvasRenderingContext2D, points: Point[], closed: boolean) => {
  const n = points.length;
  const at = (i: number) => (closed ? points[(i + n) % n] : points[Math.min(n - 1, Math.max(0, i))]);
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    if (b.x === c.x && b.y === c.y) continue;
    ctx.bezierCurveTo(b.x + (c.x - a.x) / 6, b.y + (c.y - a.y) / 6, c.x - (d.x - b.x) / 6, c.y - (d.y - b.y) / 6, c.x, c.y);
  }
  if (closed) ctx.closePath();
};

export const points = (...pairs: Pair[]): Point[] => pairs.map(([x, y]) => ({ x, y }));

// `line` is the weight of an outline and `thin` of a fold or crease, in picture units.
export const createPen = (ctx: CanvasRenderingContext2D, line: number) => {
  const thin = line * 0.62;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;

  const fill = (shape: Point[], color: string) => {
    ctx.beginPath();
    trace(ctx, shape, true);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const outline = (shape: Point[], closed = true, width = line) => {
    ctx.beginPath();
    trace(ctx, shape, closed);
    ctx.lineWidth = width;
    ctx.stroke();
  };
  // Colours `shade` over the part of it that falls inside `shape`.
  const shaded = (shape: Point[], shade: Point[], color: string) => {
    ctx.save();
    ctx.beginPath();
    trace(ctx, shape, true);
    ctx.clip();
    fill(shade, color);
    ctx.restore();
  };

  // A rounded limb through `spine`, `widths` being half its thickness at each point.
  // Drawn very small, the ink line can take up all of it.
  const tube = (spine: Point[], widths: number[], grow: number, color: string) => {
    const half = (i: number) => Math.max(0, widths[i] + grow);
    ctx.fillStyle = color;
    spine.forEach((p, i) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, half(i), 0, Math.PI * 2);
      ctx.fill();
      const q = spine[i + 1];
      if (!q) return;
      const long = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const nx = -(q.y - p.y) / long;
      const ny = (q.x - p.x) / long;
      const [w, v] = [half(i), half(i + 1)];
      ctx.beginPath();
      ctx.moveTo(p.x + nx * w, p.y + ny * w);
      ctx.lineTo(q.x + nx * v, q.y + ny * v);
      ctx.lineTo(q.x - nx * v, q.y - ny * v);
      ctx.lineTo(p.x - nx * w, p.y - ny * w);
      ctx.fill();
    });
  };
  const limb = (spine: Point[], widths: number[], color: string) => {
    tube(spine, widths, line / 2, INK);
    tube(spine, widths, -line / 2, color);
  };

  return { ctx, line, thin, fill, outline, shaded, tube, limb };
};

export type Pen = ReturnType<typeof createPen>;

type Box = { left: number; top: number; right: number; bottom: number };
let scratch: HTMLCanvasElement | null = null;

// Fades a drawing made of many parts as one piece, so its parts don't show through each other.
// `box` is where it lies on the canvas, in the units of the page.
export const asOne = (ctx: CanvasRenderingContext2D, alpha: number, ratio: number, box: Box, paint: (ctx: CanvasRenderingContext2D) => void) => {
  if (alpha <= 0) return;
  if (alpha > 0.995) {
    paint(ctx);
    return;
  }
  scratch ??= document.createElement('canvas');
  const { width, height } = ctx.canvas;
  if (scratch.width !== width || scratch.height !== height) Object.assign(scratch, { width, height });
  const x = Math.max(0, Math.floor(box.left * ratio));
  const y = Math.max(0, Math.floor(box.top * ratio));
  const w = Math.min(width, Math.ceil(box.right * ratio)) - x;
  const h = Math.min(height, Math.ceil(box.bottom * ratio)) - y;
  const spare = scratch.getContext('2d');
  if (!spare || w <= 0 || h <= 0) return;
  spare.setTransform(1, 0, 0, 1, 0, 0);
  spare.clearRect(x, y, w, h);
  spare.setTransform(ctx.getTransform());
  spare.save();
  paint(spare);
  spare.restore();
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  ctx.drawImage(scratch, x, y, w, h, x, y, w, h);
  ctx.restore();
};
