import { existsSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import NetScene from '@/components/NetScene';
import { church } from '@/content/church';
import { drawNet, knotAt, LAND, netAt, RELEASE } from '@/lib/cast-net';

const place = { hand: { x: 800, y: 200 }, target: { x: 400, y: 500 }, haulX: 620, radius: 200, depth: 180 };

describe('net scene', () => {
  it('shows the tagline and the fisherman, even before the water loads', () => {
    render(<NetScene />);
    expect(screen.getByRole('heading', { name: church.tagline })).toBeTruthy();
    const src = screen.getByRole('img', { name: /fisherman/i }).getAttribute('src');
    expect(existsSync(`public${src}`)).toBe(true);
  });

  const rim = (t: number) =>
    Array.from({ length: 32 }, (_, i) => knotAt({ ...place, t, time: 0 }, i / 32, 1));
  const across = (t: number) => Math.max(...rim(t).map((p) => p.x)) - Math.min(...rim(t).map((p) => p.x));

  it('draws no net until it is thrown', () => {
    const ctx = { stroke: vi.fn(), fill: vi.fn() } as unknown as CanvasRenderingContext2D;
    for (const t of [0, RELEASE / 2, RELEASE]) drawNet(ctx, { ...place, t, time: 0 }, '#000');
    expect(ctx.stroke).not.toHaveBeenCalled();
    expect(ctx.fill).not.toHaveBeenCalled();
  });

  it('grows out of the hands', () => {
    expect(netAt({ ...place, t: RELEASE }).rim).toEqual(place.hand);
    expect(across(RELEASE)).toBeLessThan(1);
    expect(across(RELEASE + 0.1)).toBeGreaterThan(across(RELEASE + 0.03));
  });

  it('opens clear of the person', () => {
    for (let t = RELEASE + 0.1; t <= LAND; t += 0.02) {
      expect(Math.max(...rim(t).map((p) => p.x))).toBeLessThan(place.hand.x);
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
});
