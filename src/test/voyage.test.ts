import { describe, expect, it } from 'vitest';
import { church } from '@/content/church';
import { BAY, cameraAt, EARTH, placeOn } from '@/lib/voyage';

const desk = { width: 1280, height: 760, boat: { x: 975, y: 471, length: 500 } };
const phone = { width: 375, height: 740, boat: { x: 311, y: 459, length: 218 } };

describe('the climb from the boat to the Earth', () => {
  it('starts exactly where the boat is, so there is no jump', () => {
    for (const view of [desk, phone]) {
      const start = cameraAt(0, view);
      expect(start).toMatchObject({ x: view.boat.x, y: view.boat.y, pitch: 0 });
      expect(start.scale).toBeCloseTo(1);
    }
  });

  it('only ever climbs, and ends looking straight down', () => {
    for (let z = 0.01; z <= 1; z += 0.01) {
      expect(cameraAt(z, desk).distance).toBeGreaterThan(cameraAt(z - 0.01, desk).distance);
    }
    expect(cameraAt(1, desk).pitch).toBeCloseTo(Math.PI / 2);
  });

  it('ends with the whole Earth on the screen', () => {
    for (const view of [desk, phone]) {
      const end = cameraAt(1, view);
      const radius = end.focal * Math.tan(Math.asin(EARTH / (EARTH + end.distance)));
      expect(end.x + radius).toBeLessThan(view.width);
      expect(end.x - radius).toBeGreaterThan(0);
      expect(end.y + radius).toBeLessThan(view.height);
      expect(end.y - radius).toBeGreaterThan(0);
    }
  });

  it('ends with the Earth in the middle, below the closing words', () => {
    for (const [view, words] of [[desk, 260], [phone, 390], [{ ...desk, height: 620 }, 230]] as const) {
      const end = cameraAt(1, { ...view, words });
      const radius = end.focal * Math.tan(Math.asin(EARTH / (EARTH + end.distance)));
      expect(end.x).toBeCloseTo(view.width / 2);
      expect(end.y - radius).toBeGreaterThan(words);
      expect(end.y + radius).toBeLessThan(view.height);
    }
  });

  it('puts each place on the right side of the bay', () => {
    const camera = cameraAt(0.7, desk);
    const [iligan, dipolog, gensan] = church.places.map((place) => placeOn(camera, place));
    expect(placeOn(camera, BAY)).toEqual({ x: camera.x, y: camera.y });
    expect(dipolog.x).toBeLessThan(iligan.x);
    expect(dipolog.y).toBeLessThan(iligan.y);
    expect(gensan.x).toBeGreaterThan(iligan.x);
    expect(gensan.y).toBeGreaterThan(iligan.y);
  });

  it('shows every place at once on the way up', () => {
    for (const view of [desk, phone]) {
      const inView = (z: number) =>
        church.places.every((place) => {
          const { x, y } = placeOn(cameraAt(z, view), place);
          return x > 40 && x < view.width - 40 && y > 110 && y < view.height - 45;
        });
      const apart = (z: number) => {
        const [a, b] = church.places.map((place) => placeOn(cameraAt(z, view), place));
        return Math.hypot(a.x - b.x, a.y - b.y);
      };
      // For a good stretch of the scroll, with room between the names.
      const good = Array.from({ length: 101 }, (_, i) => i / 100).filter((z) => z > 0.61 && inView(z) && apart(z) > 52);
      expect(good.length).toBeGreaterThanOrEqual(8);
    }
  });
});
