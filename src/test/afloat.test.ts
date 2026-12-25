import { describe, expect, it } from 'vitest';
import { atRest, ride, underHull } from '@/lib/afloat';

const settle = (water: { height: number; slope: number }, lean = 0, step = 0.016) => {
  let boat = atRest();
  for (let t = 0; t < 12; t += step) boat = ride(boat, water, lean, step);
  return boat;
};

describe('the boat on the water', () => {
  it('reads the height and slope of the water under its hull', () => {
    const water = underHull((x) => 5 + (x - 200) * 0.1, 100, 300);
    expect(water.height).toBeCloseTo(5);
    expect(water.slope).toBeCloseTo(0.1);
  });

  it('comes to rest on the water, tilted along it', () => {
    const boat = settle({ height: 8, slope: 0.05 }, 1);
    expect(boat.rise).toBeCloseTo(8, 1);
    expect(boat.tilt).toBeCloseTo(1 + (Math.atan(0.05) * 180) / Math.PI, 1);
  });

  it('stays steady on a slow device', () => {
    const boat = settle({ height: 8, slope: 0.05 }, 0, 0.05);
    expect(boat.rise).toBeCloseTo(8, 1);
  });
});
