// The camera that leaves the boat: it starts level with the water, climbs until it looks
// straight down, and keeps going until the whole Earth is in view. Distances are in kilometres.
import { clamp, mix, smooth } from '@/lib/ink';

export const EARTH = 6371;
// Iligan Bay, just off the church's city.
export const BAY = { lat: 8.35, lon: 124.15 };
// The boat, bow to stern.
export const BOAT_LENGTH = 0.007;

export type View = {
  width: number;
  height: number;
  // How much of the height shows, on a screen shorter than the scene.
  seen?: number;
  // How far down the closing words reach, in pixels. The whole Earth fits below them.
  words?: number;
  // Where the boat floats before the camera moves, and how long it looks there, in pixels.
  boat: { x: number; y: number; length: number };
};

export type Camera = {
  // How far it is from the boat, and how steeply it looks down, in radians.
  distance: number;
  pitch: number;
  // Where the boat is on the screen. It is always the point the camera looks at.
  x: number;
  y: number;
  focal: number;
  // The boat's size against its size at the start.
  scale: number;
};

export const between = (z: number, from: number, to: number) => smooth(clamp((z - from) / (to - from)));

// The climb slows down over Mindanao, so there is time to read the names of the places.
const slowed = (z: number, over: number) => {
  const gone = (at: number) => at - 0.045 * Math.tanh((at - over) / 0.06);
  return (gone(z) - gone(0)) / (gone(1) - gone(0));
};

// Where a place on the Earth is on the screen, once the camera looks straight down.
export const placeOn = ({ x, y, focal, distance }: Camera, { lat, lon }: { lat: number; lon: number }) => {
  const rad = Math.PI / 180;
  const turn = (lon - BAY.lon) * rad;
  const [a, b] = [lat * rad, BAY.lat * rad];
  const east = Math.cos(a) * Math.sin(turn);
  const north = Math.sin(a) * Math.cos(b) - Math.cos(a) * Math.sin(b) * Math.cos(turn);
  const up = Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos(turn);
  const size = (focal * EARTH) / (distance + EARTH * (1 - up));
  return { x: x + east * size, y: y - north * size };
};

// How far along the climb is for a share of the scroll. It lingers beside the people in
// the other boats, over the whole fleet, where there is something to read, and over the cities.
const PACE = {
  wide: [[0, 0], [0.06, 0.07], [0.14, 0.108], [0.25, 0.14], [0.31, 0.19], [0.39, 0.25], [0.7, 0.32], [0.77, 0.47], [0.82, 0.6], [0.93, 0.8], [1, 1]],
  phone: [[0, 0], [0.06, 0.07], [0.14, 0.108], [0.25, 0.14], [0.31, 0.175], [0.39, 0.205], [0.7, 0.27], [0.77, 0.46], [0.82, 0.6], [0.93, 0.78], [1, 1]],
};
export const paced = (way: number, wide: boolean) => {
  const stops = PACE[wide ? 'wide' : 'phone'];
  const slope = (i: number) => (stops[i + 1][1] - stops[i][1]) / (stops[i + 1][0] - stops[i][0]);
  // The speed at a stop, between the speeds on either side of it, so the camera never jerks.
  const speed = (i: number) => {
    if (i === 0) return slope(0);
    if (i === stops.length - 1) return slope(i - 1);
    return (2 * slope(i - 1) * slope(i)) / (slope(i - 1) + slope(i));
  };
  const i = Math.max(0, stops.findIndex(([at]) => way <= at) - 1);
  const [[a, from], [b, to]] = [stops[i], stops[i + 1]];
  const k = clamp((way - a) / (b - a));
  return (
    from + (to - from) * smooth(k) + (b - a) * k * (1 - k) * (speed(i) * (1 - k) - speed(i + 1) * k)
  );
};

// `z` runs from 0 (beside the boat) to 1 (the whole Earth).
export const cameraAt = (z: number, { width, height, seen = height, words = seen * 0.33, boat }: View): Camera => {
  const wide = width >= 768;
  const focal = height * 1.15;
  const near = (focal * BOAT_LENGTH) / boat.length;
  // Far enough away for the globe to fill the room under the closing words.
  const [top, bottom] = [words + seen * 0.03, seen * 0.97];
  const radius = Math.min(Math.max(bottom - top, seen * 0.3) / 2, width * 0.42);
  const far = EARTH / Math.sin(Math.atan(radius / focal)) - EARTH;
  // Each step multiplies the distance, so the climb looks even. It starts and ends gently.
  const s = slowed(z, wide ? 0.71 : 0.68);
  const climb = s * (0.15 + s * (2.6 - 1.75 * s));
  const distance = near * (far / near) ** climb;
  const move = between(z, 0.04, 0.5);
  return {
    distance,
    pitch: (between(z, 0.015, 0.33) * Math.PI) / 2,
    // On wide screens it keeps to the right of the mission, then drifts to the middle.
    // It moves down for the closing words only after the names of the cities have gone.
    x: mix(mix(boat.x, width * (wide ? 0.74 : 0.5), move), width / 2, between(z, 0.32, 0.6)),
    y: mix(mix(boat.y, seen * 0.58, move), (top + bottom) / 2, between(z, 0.74, 0.96)),
    focal,
    scale: near / distance,
  };
};
