import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import NetScene from '@/components/NetScene';
import { church } from '@/content/church';
import { knotAt, LAND, netAt, RELEASE, START } from '@/lib/cast-net';
import { haulAt, palmsAt, poseAt } from '@/lib/fisherman';

const place = { hand: { x: 800, y: 200 }, target: { x: 400, y: 500 }, haulX: 620, radius: 200, depth: 180 };

describe('net scene', () => {
  it('reaches the bottom of the screen when a phone hides its address bar', () => {
    const { container } = render(<NetScene />);
    expect(container.querySelector('section > div')!.className).toContain('h-[100lvh]');
  });

  it('shows the tagline and the fisherman, even before the water loads', () => {
    render(<NetScene />);
    expect(screen.getByRole('heading', { name: church.tagline })).toBeTruthy();
    const src = screen.getByRole('img', { name: /fisherman/i }).getAttribute('src');
    expect(existsSync(`public${src}`)).toBe(true);
  });

  const rim = (t: number) =>
    Array.from({ length: 32 }, (_, i) => knotAt({ ...place, t, time: 0 }, i / 32, 1));
  const across = (t: number) => Math.max(...rim(t).map((p) => p.x)) - Math.min(...rim(t).map((p) => p.x));

  it('stays gathered in his hands until he lets go', () => {
    for (const t of [0, START, RELEASE]) {
      expect(netAt({ ...place, t }).crown).toEqual(place.hand);
      expect(across(t)).toBeLessThan(place.radius * 0.4);
    }
    expect(across(RELEASE + 0.1)).toBeGreaterThan(across(RELEASE));
  });

  it('winds up behind him, then throws forward', () => {
    const x = (t: number) => palmsAt(poseAt(t, 0)).far.x;
    expect(x(START)).toBeGreaterThan(x(0) + 80);
    expect(x(RELEASE)).toBeLessThan(x(0) - 80);
  });

  it('moves his hands without jumps', () => {
    for (let t = 0.002; t <= 1; t += 0.002) {
      const [a, b] = [palmsAt(poseAt(t - 0.002, 0)), palmsAt(poseAt(t, 0))];
      for (const hand of ['near', 'far'] as const) {
        expect(Math.hypot(a[hand].x - b[hand].x, a[hand].y - b[hand].y)).toBeLessThan(20);
      }
    }
  });

  it('opens clear of the person', () => {
    for (let t = RELEASE + 0.1; t <= LAND; t += 0.02) {
      expect(Math.max(...rim(t).map((p) => p.x))).toBeLessThan(place.hand.x);
    }
  });

  it('opens clear of him on a phone, where there is less room', () => {
    const phone = { hand: { x: 246, y: 360 }, target: { x: 116, y: 459 }, haulX: 225, radius: 112, depth: 174, time: 0 };
    for (let t = RELEASE + 0.1; t <= LAND; t += 0.02) {
      for (let i = 0; i < 32; i++) expect(knotAt({ ...phone, t }, i / 32, 1).x).toBeLessThan(phone.hand.x);
    }
  });

  it('moves every knot without jumps', () => {
    const hang = { x: 70, y: 180 };
    for (let t = 0.002; t <= 1; t += 0.002) {
      for (let i = 0; i < 12; i++) {
        for (const f of [0, 0.3, 0.7, 1]) {
          const [a, b] = [t - 0.002, t].map((at) => knotAt({ ...place, hang, t: at, time: 0 }, i / 12, f));
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(place.radius * 0.05);
        }
      }
    }
  });

  it('lands wide open on the water', () => {
    const net = netAt({ ...place, t: LAND });
    expect(net.rim.x).toBeCloseTo(place.target.x);
    expect(net.rim.y).toBeCloseTo(place.target.y);
    expect(across(LAND)).toBeGreaterThan(place.radius * 1.8);
  });

  it('closes into a bag beside the boat at the end', () => {
    const net = netAt({ ...place, t: 1 });
    expect(net.rim.y).toBeCloseTo(place.target.y + place.depth);
    expect(net.rim.x).toBeCloseTo(place.haulX);
    expect(across(1)).toBeLessThan(across(LAND) * 0.25);
    expect(net.crown.y).toBeGreaterThan(place.target.y);
    expect(net.crown.y).toBeLessThan(net.rim.y);
  });

  it('hauls hand over hand, with the rope always in line and never jumping', () => {
    const water = { x: -8, y: 692 };
    const gap = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);
    for (let round = 0.005; round <= 2; round += 0.005) {
      const [a, b] = [haulAt(round - 0.005, water), haulAt(round, water)];
      // The hands, where they end up on the arms, and both ends of the rope between them.
      const [from, to] = [palmsAt(a.pose), palmsAt(b.pose)];
      for (const hand of ['near', 'far'] as const) expect(gap(from[hand], to[hand])).toBeLessThan(8);
      // One hand always holds the front of the rope.
      expect(Math.min(gap(b.rope[0], to.near), gap(b.rope[0], to.far))).toBeLessThan(3);
      expect(gap(a.rope[1], b.rope[1])).toBeLessThan(12);
      // The front of the rope stays on one line from the water to where he lets go.
      const lean = (470 - water.x) * (b.rope[0].y - water.y) - (185 - water.y) * (b.rope[0].x - water.x);
      expect(Math.abs(lean) / 696).toBeLessThan(0.5);
    }
  });
});
