// The moving water between sections of the home page. SeaCanvas runs it.
export type Sea = {
  width: number;
  height: number;
  // In seconds. It stands still for visitors who ask for less motion.
  time: number;
  // How far the canvas has come up the screen: 0 as it enters at the bottom, 1 at the top.
  passed: number;
};

// The height of the sea along the screen, in pixels around its resting line.
export const swellAt = (x: number, time: number, size: number, shift = 0) =>
  size * (0.62 * Math.sin(x * 0.0105 + time * 0.85 + shift) + 0.38 * Math.sin(x * 0.0235 - time * 0.6 + shift * 1.7));

// Fills from the swell to the `edge` of the canvas: its top (0) or its bottom (its height).
export const fillSea = (ctx: CanvasRenderingContext2D, { width, time }: Sea, edge: number, level: number, size: number, shift = 0) => {
  ctx.beginPath();
  ctx.moveTo(0, edge);
  for (let x = 0; x < width + 8; x += 8) ctx.lineTo(x, level + swellAt(x, time, size, shift));
  ctx.lineTo(width + 8, edge);
  ctx.closePath();
  ctx.fill();
};
