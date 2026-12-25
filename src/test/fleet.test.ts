import { describe, expect, it } from 'vitest';
import { FLEET, NEARBY, onWater, SEA, spotOf } from '@/lib/fleet';
import { cameraAt, paced } from '@/lib/voyage';

const desk = { width: 1280, height: 760, boat: { x: 975, y: 471, length: 500 } };
const phone = { width: 375, height: 740, boat: { x: 311, y: 459, length: 218 } };

// How far apart the two closest are.
const closest = (spots: { x: number; y: number }[]) =>
  Math.min(...spots.flatMap((a, i) => spots.slice(i + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));

describe('the other boats', () => {
  it('keep clear of each other and of his', () => {
    expect(closest([...FLEET, ...NEARBY, ...SEA])).toBeGreaterThan(8);
  });

  it('come together around him without running into each other', () => {
    const all = [...FLEET, ...NEARBY];
    const far = (gathered: number) => Math.max(...all.map((boat) => spotOf(boat, gathered)).map(({ x, y }) => Math.hypot(x, y)));
    expect(far(1)).toBeLessThan(far(0) * 0.8);
    expect(closest([...all, ...SEA].map((boat) => spotOf(boat, 1)))).toBeGreaterThan(8);
  });

  it('fill the sea on every side when it is seen from high up', () => {
    const camera = cameraAt(paced(0.7, true), desk);
    const seen = SEA.map((boat) => onWater(camera, spotOf(boat, 1))!).filter(({ x, y }) => x > 0 && x < desk.width && y > 0 && y < desk.height);
    expect(seen.length).toBeGreaterThan(50);
    expect(seen.length).toBeLessThan(220);
    for (const [left, top] of [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]]) {
      const here = seen.filter(({ x, y }) => x >= left * desk.width && x < (left + 0.5) * desk.width && y >= top * desk.height && y < (top + 0.5) * desk.height);
      expect(here.length).toBeGreaterThan(8);
    }
  });

  it('are scattered with no pattern, before and after', () => {
    for (const gathered of [0, 1]) {
      const spots = FLEET.map((boat) => spotOf(boat, gathered));
      const spread = (all: number[]) => {
        const mean = all.reduce((sum, n) => sum + n, 0) / all.length;
        return Math.sqrt(all.reduce((sum, n) => sum + (n - mean) ** 2, 0) / all.length) / mean;
      };
      // In rows or rings, the nearest neighbour is always about as far away.
      const nearest = spots.map((a) => Math.min(...spots.filter((b) => b !== a).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
      expect(spread(nearest)).toBeGreaterThan(0.2);
      // And they do not all point at him.
      const facing = spots.slice(1).filter(({ x, y, turn }) => Math.abs(Math.sin(Math.atan2(y, x) + turn)) < 0.25).length;
      expect(facing).toBeLessThan(FLEET.length / 3);
    }
  });

  it('come close enough to tell apart, young and old, before the climb goes higher', () => {
    expect(new Set(NEARBY.map(({ look }) => look)).size).toBe(NEARBY.length);
    for (const view of [desk, phone]) {
      const wide = view.width >= 768;
      const near = NEARBY.map((boat) => onWater(cameraAt(paced(0.24, wide), view), boat)).filter(
        (at) => at && at.x > 0 && at.x < view.width && at.y < view.height && at.metre * 7 > (wide ? 150 : 70),
      );
      expect(near.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('are in sight while the page says he is not alone', () => {
    for (const view of [desk, phone]) {
      const camera = cameraAt(paced(0.37, view.width >= 768), view);
      const seen = [...FLEET, ...NEARBY].map((boat) => onWater(camera, boat)).filter(
        (at) => at && at.x > 0 && at.x < view.width && at.y > 0 && at.y < view.height && at.metre * 7 > 14,
      );
      expect(seen.length).toBeGreaterThanOrEqual(6);
    }
  });
});

describe('the pace of the climb', () => {
  it('goes from the boat to the Earth without turning back or jumping', () => {
    for (const wide of [true, false]) {
      expect(paced(0, wide)).toBeCloseTo(0);
      expect(paced(1, wide)).toBeCloseTo(1);
      for (let way = 0.005; way <= 1; way += 0.005) {
        const step = paced(way, wide) - paced(way - 0.005, wide);
        expect(step).toBeGreaterThan(0);
        expect(step).toBeLessThan(0.03);
      }
    }
  });
});
