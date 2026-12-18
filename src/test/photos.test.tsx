import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/App';
import { journey, lifeTogether, type Gallery } from '@/content/photos';

const sectionFor = (path: string, heading: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
  return screen.getByRole('heading', { name: heading }).closest('section')!;
};

const all = ({ banner, photos }: Gallery) => [banner, ...photos];

const reduceMotion = (reduce: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion') ? reduce : true,
  }));

const galleries: [string, string, Gallery][] = [
  ['/', 'Life together', lifeTogether],
  ['/about', 'Our journey', journey],
];

describe('church photos', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(galleries)('%s shows the "%s" photos without captions', (path, heading, gallery) => {
    const section = sectionFor(path, heading);
    const images = within(section).getAllByRole('img');
    expect(images.map((img) => img.getAttribute('src'))).toEqual(all(gallery).map((p) => p.src));
    expect(images.every((img) => img.getAttribute('alt'))).toBe(true);
    expect(section.querySelector('figcaption')).toBeNull();
    expect(section.textContent).toBe(heading);
  });

  it.each([...all(lifeTogether), ...all(journey)])('$src is in the public folder', ({ src, sketch }) => {
    expect(existsSync(`public${src}`)).toBe(true);
    if (sketch) expect(existsSync(`public${sketch}`)).toBe(true);
  });

  it.each(galleries)('%s has no moving layers or drawn line', (path, heading) => {
    reduceMotion(false);
    expect(sectionFor(path, heading).querySelector('[data-speed], [data-draw]')).toBeNull();
  });

  it.each(galleries)('%s turns each line drawing into its photo on scroll', (path, heading, gallery) => {
    reduceMotion(false);
    const section = sectionFor(path, heading);
    const drawn = all(gallery).filter((p) => p.sketch);
    expect(drawn.length).toBeGreaterThanOrEqual(3);
    for (const { src, sketch } of drawn) {
      expect(section.querySelector(`img[src="${sketch}"][alt=""]`)).not.toBeNull();
      expect(section.querySelector<HTMLElement>(`img[src="${src}"][data-fade]`)!.style.opacity).not.toBe('');
    }
  });

  it.each(galleries)('%s shows the photos, not the drawings, with less motion', (path, heading) => {
    reduceMotion(true);
    const section = sectionFor(path, heading);
    const fading = [...section.querySelectorAll<HTMLElement>('[data-fade]')];
    expect(fading.every((el) => el.style.opacity === '')).toBe(true);
  });
});
