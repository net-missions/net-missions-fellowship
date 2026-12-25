import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import SundayInvite from '@/components/SundayInvite';
import { church } from '@/content/church';

const open = () => {
  render(<SundayInvite />);
  return screen.getByRole('heading', { name: 'See you this Sunday' }).closest('section')!;
};

describe('Sunday invitation', () => {
  it('shows one photo behind the words', () => {
    const images = [...open().querySelectorAll('img')];
    expect(images).toHaveLength(1);
    expect(images[0].getAttribute('alt')).toBeTruthy();
    expect(images[0].getAttribute('src')).toMatch(/photos\/gallery/);
    expect(existsSync(`public${images[0].getAttribute('src')}`)).toBe(true);
  });

  it('gives the service time and directions, with no hint text', () => {
    const band = open();
    expect(band.textContent).toContain(church.services[0].time);
    expect(screen.getByRole('link', { name: /get directions/i }).getAttribute('href')).toBe(church.directionsUrl);
    expect(band.textContent).not.toMatch(/cursor|touch the screen/i);
  });
});
