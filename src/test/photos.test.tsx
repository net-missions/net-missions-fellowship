import { existsSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/App';
import { aboutOpening, contactOpening, gatheringPhotos, journey, lifeTogether, missionPhotos, sundayInvite, worshipTeam, youthTogether, youthWorship, type Photo } from '@/content/photos';

const sectionFor = (path: string, heading: string) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
  return screen.getByRole('heading', { name: heading }).closest('section')!;
};

const journeyPhotos = [journey.banner, ...journey.photos];

const reduceMotion = (reduce: boolean) =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion') ? reduce : true,
  }));

const galleries: [string, string, Photo[]][] = [
  ['/', 'Our mission', missionPhotos],
  ['/about', 'Our mission', missionPhotos],
  ['/about', 'Our journey', journeyPhotos],
];

describe('church photos', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(galleries)('%s shows the "%s" photos without captions', (path, heading, photos) => {
    const section = sectionFor(path, heading);
    const images = within(section).getAllByRole('img');
    expect(images.map((img) => img.getAttribute('src'))).toEqual(photos.map((p) => p.src));
    expect(images.every((img) => img.getAttribute('alt'))).toBe(true);
    expect(section.querySelector('figcaption')).toBeNull();
  });

  it.each([aboutOpening, contactOpening, ...youthTogether, ...gatheringPhotos, sundayInvite, lifeTogether, worshipTeam, youthWorship, ...missionPhotos, ...journeyPhotos])('$src is in the public folder', ({ src }) => {
    expect(existsSync(`public${src}`)).toBe(true);
  });

  it.each(galleries)('%s has no moving layers or drawn line', (path, heading) => {
    reduceMotion(false);
    expect(sectionFor(path, heading).querySelector('[data-speed], [data-draw]')).toBeNull();
  });

  it.each(galleries)('%s shows the "%s" photos on their own, with no drawing over them', (path, heading, photos) => {
    reduceMotion(false);
    const images = [...sectionFor(path, heading).querySelectorAll('img')];
    expect(images).toHaveLength(photos.length);
    expect(images.every((img) => img.style.opacity === '')).toBe(true);
  });
});
