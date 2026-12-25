// How the boat floats: it rises, tilts and slides with the water under its hull, a little late
// and a little too far, as something heavy does.
export type Surface = (x: number) => number;

export type Float = { rise: number; riseSpeed: number; tilt: number; tiltSpeed: number; slide: number; slideSpeed: number };

export const atRest = (tilt = 0): Float => ({ rise: 0, riseSpeed: 0, tilt, tiltSpeed: 0, slide: 0, slideSpeed: 0 });

const SAMPLES = 9;

// The mean height of the water along the hull, and how steeply it climbs to the right.
export const underHull = (surface: Surface, from: number, to: number) => {
  let height = 0;
  let climb = 0;
  let spread = 0;
  for (let i = 0; i < SAMPLES; i++) {
    const u = i / (SAMPLES - 1) - 0.5;
    const y = surface(from + (u + 0.5) * (to - from));
    height += y / SAMPLES;
    climb += u * y;
    spread += u * u;
  }
  return { height, slope: climb / spread / (to - from) };
};

// Moves the boat on by `step` seconds. Heights are in pixels, down the screen; `lean` is the
// tilt in degrees that the man's own weight gives it.
export const ride = (boat: Float, water: { height: number; slope: number }, lean: number, step: number): Float => {
  // Short steps keep the springs steady when the page runs slowly.
  const parts = Math.max(1, Math.ceil(step / 0.016));
  const dt = step / parts;
  const next = { ...boat };
  const tilt = lean + (Math.atan(water.slope) * 180) / Math.PI;
  for (let i = 0; i < parts; i++) {
    next.riseSpeed += ((water.height - next.rise) * 34 - next.riseSpeed * 5.5) * dt;
    next.rise += next.riseSpeed * dt;
    next.tiltSpeed += ((tilt - next.tilt) * 26 - next.tiltSpeed * 3.4) * dt;
    next.tilt += next.tiltSpeed * dt;
    // It slides toward the trough and is held by its anchor.
    next.slideSpeed += ((water.slope * 260 - next.slide) * 4 - next.slideSpeed * 2.4) * dt;
    next.slide += next.slideSpeed * dt;
  }
  return next;
};
