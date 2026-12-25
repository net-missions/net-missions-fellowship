import { describe, expect, it } from 'vitest';
import { render, screen, within as inside } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/App';
import { church } from '@/content/church';
import { route } from '@/content/route';
import { distanceTo, heightAt, legs, lengthOf, roads, routeLine, turnInto, type Spot } from '@/lib/route-map';

const [lat, lon] = church.directionsUrl.split('destination=')[1].split(',').map(Number);
const spot = (link: string): Spot => {
  const [a, b] = link.split('query=')[1].split(',').map(Number);
  return [(b - lon) * 110175, (a - lat) * 110574];
};

describe('route map', () => {
  it('starts at the Green Valley corner and ends at the church', () => {
    const [sx, sy] = spot(route.startUrl);
    expect(Math.hypot(routeLine[0][0] - sx, routeLine[0][1] - sy)).toBeLessThan(6);
    const [x, y] = routeLine[routeLine.length - 1];
    expect(Math.hypot(x, y)).toBeLessThan(8);
  });

  it('stays on the streets all the way', () => {
    for (const p of routeLine) expect(Math.min(...roads.map((r) => distanceTo(p, r.points)))).toBeLessThan(2.5);
  });

  it('joins each leg to the next and turns the way the directions say', () => {
    expect(route.steps).toHaveLength(legs.length);
    for (let i = 1; i < legs.length; i++) {
      expect(legs[i][0]).toEqual(legs[i - 1][legs[i - 1].length - 1]);
      expect(route.steps[i].heading.toLowerCase()).toContain(turnInto(i));
    }
    expect(lengthOf(routeLine)).toBeGreaterThan(200);
    expect(lengthOf(routeLine)).toBeLessThan(300);
  });

  it('has City Hall on the hill above the church', () => {
    expect(heightAt(352, 225) - heightAt(0, 0)).toBeGreaterThan(15);
  });

  it('writes the directions out on the contact page', () => {
    render(
      <MemoryRouter initialEntries={['/contact']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    const steps = inside(screen.getByRole('list', { name: /way to the church/i })).getAllByRole('listitem');
    expect(steps.map((s) => s.textContent)).toEqual(route.steps.map((s) => expect.stringContaining(s.heading)));
  });

  it('falls back to the Google map on the home page where 3D cannot run', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppRoutes />
      </MemoryRouter>,
    );
    expect(screen.getByTitle('Map to the church')).toBeTruthy();
  });
});
