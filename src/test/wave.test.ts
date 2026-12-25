import { describe, expect, it } from 'vitest';
import { wavingArm } from '@/lib/facing';
import { NEARBY } from '@/lib/fleet';
import { glance } from '@/lib/glance';

describe('waving', () => {
  const round = Array.from({ length: 8 * 60 + 1 }, (_, i) => wavingArm(i / 60));
  const gap = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

  it('lifts and lowers the arm without snapping', () => {
    // In a sixtieth of a second, on a figure about 680 tall.
    for (const joint of ['elbow', 'wrist'] as const) {
      expect(Math.max(...round.slice(1).map((arm, i) => gap(arm[joint], round[i][joint])))).toBeLessThan(12);
    }
  });

  it('keeps the hand beside the head, clear of the face and the hat', () => {
    // The widest hat that waves reaches 128 to the side.
    for (const { wrist } of round) if (wrist.y < 190) expect(wrist.x).toBeLessThan(-150);
  });

  it('goes up, sways there, and comes down again', () => {
    const top = round.slice(75, 270).map(({ wrist }) => wrist);
    expect(Math.max(...top.map(({ y }) => y))).toBeLessThan(170);
    expect(Math.max(...top.map(({ x }) => x)) - Math.min(...top.map(({ x }) => x))).toBeGreaterThan(40);
    expect(round[400].wrist.y).toBeGreaterThan(400);
  });
});

describe('looking at the visitor', () => {
  // The people close by and him, over five minutes.
  const seeds = [...NEARBY.map(({ beat }) => beat), 0.37];
  const times = Array.from({ length: 3000 }, (_, i) => i / 10);
  const looking = times.map((time) => seeds.map((seed) => glance(time, seed) > 0.5));

  it('happens at everyone\'s own moments, never all at once', () => {
    const at = looking.map((all) => all.filter(Boolean).length);
    expect(Math.max(...at)).toBeLessThan(seeds.length);
    // Usually a few of them are, and hardly ever most.
    const mean = at.reduce((sum, n) => sum + n, 0) / at.length;
    expect(mean).toBeGreaterThan(1);
    expect(mean).toBeLessThan(3);
    // Everyone gets a turn.
    seeds.forEach((_, i) => expect(looking.filter((all) => all[i]).length).toBeGreaterThan(300));
  });

  it('turns the head smoothly', () => {
    for (const seed of seeds) {
      for (let time = 0; time < 120; time += 1 / 60) expect(Math.abs(glance(time + 1 / 60, seed) - glance(time, seed))).toBeLessThan(0.08);
    }
  });
});
