import { describe, expect, it } from 'vitest';
import { CATCH, catchAt, knotAt, LAND, type Throw } from '@/lib/cast-net';

const throwAt = (t: number, time: number, radius: number): Throw => ({
  t, time, radius, hand: { x: 800, y: 200 }, target: { x: 400, y: 450 }, haulX: 560, depth: radius * 1.1,
});

describe('the catch', () => {
  it('fills the net', () => {
    expect(CATCH).toHaveLength(12);
  });

  it.each([['desktop', 280], ['phone', 115]])('never swims out through the mesh on a %s', (_, radius) => {
    for (let t = LAND + 0.02; t <= 1; t += 0.04) {
      for (let time = 0; time < 12; time += 0.7) {
        const shot = throwAt(t, time, radius);
        const knots = Array.from({ length: 13 }, (_, f) => Array.from({ length: 24 }, (_, k) => knotAt(shot, k / 24, f / 12)));
        for (const fish of catchAt(shot)) {
          if (fish.show < 0.05) continue;
          // The rows of knots just above and below it.
          const near = [...knots].sort((a, b) => Math.abs(mean(a) - fish.y) - Math.abs(mean(b) - fish.y)).slice(0, 2).flat();
          expect(fish.x).toBeGreaterThan(Math.min(...near.map((p) => p.x)));
          expect(fish.x).toBeLessThan(Math.max(...near.map((p) => p.x)));
        }
      }
    }
  });

  it('darts about while the net is open and lies heaped once it is closed', () => {
    const roam = (t: number) => {
      const xs = Array.from({ length: 60 }, (_, i) => catchAt(throwAt(t, i * 0.1, 280))[3].x);
      return Math.max(...xs) - Math.min(...xs);
    };
    expect(roam(0.72)).toBeGreaterThan(roam(1) * 3);
  });

  it('lies heaped across the whole bag, not on one side', () => {
    const row = Array.from({ length: 24 }, (_, k) => knotAt(throwAt(1, 0, 280), k / 24, 0.65).x);
    const middle = (Math.min(...row) + Math.max(...row)) / 2;
    const left = catchAt(throwAt(1, 0, 280)).filter((fish) => fish.x < middle).length;
    expect(left).toBeGreaterThanOrEqual(4);
    expect(left).toBeLessThanOrEqual(8);
  });

  it('keeps every tail inside the closed bag', () => {
    const shot = throwAt(1, 0, 280);
    const knots = Array.from({ length: 41 }, (_, f) => Array.from({ length: 48 }, (_, k) => knotAt(shot, k / 48, f / 40)));
    catchAt(shot).forEach((fish, i) => {
      const long = 280 * CATCH[i].size * 0.52 * 1.1 * -fish.turn;
      const tail = { x: fish.x + long * Math.cos(fish.roll), y: fish.y + long * Math.sin(fish.roll) };
      const row = [...knots].sort((a, b) => Math.abs(mean(a) - tail.y) - Math.abs(mean(b) - tail.y))[0].map((p) => p.x);
      expect(tail.x, `fish ${i}`).toBeGreaterThan(Math.min(...row));
      expect(tail.x, `fish ${i}`).toBeLessThan(Math.max(...row));
    });
  });

  it('does not flap all at once', () => {
    for (let time = 0; time < 30; time += 0.5) {
      const bent = catchAt(throwAt(1, time, 280)).filter((fish) => Math.abs(fish.bend) > 0.2);
      expect(bent.length).toBeLessThan(7);
    }
  });
});

function mean(row: { y: number }[]) {
  return row.reduce((sum, p) => sum + p.y, 0) / row.length;
}
