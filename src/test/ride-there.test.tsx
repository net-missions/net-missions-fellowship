import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/App';

describe('the ride from the service times to the map', () => {
  it('stands between them on the home page, as decoration only', () => {
    const { container } = render(<MemoryRouter initialEntries={['/']}><AppRoutes /></MemoryRouter>);
    const ride = container.querySelector('[data-ride]')!;
    const after = Node.DOCUMENT_POSITION_FOLLOWING;
    expect(screen.getByRole('heading', { name: 'Service times' }).compareDocumentPosition(ride) & after).toBeTruthy();
    expect(ride.compareDocumentPosition(screen.getByRole('heading', { name: 'Come in person' })) & after).toBeTruthy();
    expect(ride.getAttribute('aria-hidden')).toBe('true');
    // Without motion it is parked.
    expect(ride.querySelector<HTMLElement>('.will-change-transform')!.style.transform).toBe('');
  });
});

describe('the water between the lower sections', () => {
  it('leads into Life together and opens the Sunday invitation, as decoration only', () => {
    const { container } = render(<MemoryRouter initialEntries={['/']}><AppRoutes /></MemoryRouter>);
    const after = Node.DOCUMENT_POSITION_FOLLOWING;
    const online = screen.getByRole('heading', { name: 'Watch online' }).closest('section')!;
    const crossing = online.nextElementSibling!;
    expect(crossing.tagName).toBe('CANVAS');
    expect(crossing.compareDocumentPosition(screen.getByRole('heading', { name: 'Life together' })) & after).toBeTruthy();
    const sunday = screen.getByRole('heading', { name: 'See you this Sunday' }).closest('section')!;
    expect(sunday.querySelector('canvas')).not.toBeNull();
    for (const water of [crossing, sunday.querySelector('canvas')!]) {
      expect(water.getAttribute('aria-hidden')).toBe('true');
      // It never gets in the way of a click.
      expect(water.className).toContain('pointer-events-none');
    }
    expect(container.querySelectorAll('section + canvas')).toHaveLength(1);
  });
});
