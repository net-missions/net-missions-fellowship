import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import PhotoRow, { PHOTOS } from '@/components/PhotoRow';
import { gatheringPhotos, lifeTogether, missionPhotos, sundayInvite, worshipTeam, youthTogether } from '@/content/photos';

describe('photo row', () => {
  it.each(PHOTOS)('$src is in the public folder', ({ src }) => {
    expect(existsSync(`public${src}`)).toBe(true);
  });

  it('shows each photo once', () => {
    const { container } = render(<PhotoRow />);
    const shown = [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    expect(shown).toEqual(PHOTOS.map((p) => p.src));
    expect([...container.querySelectorAll('img')].every((img) => img.getAttribute('alt'))).toBe(true);
    expect(new Set(shown).size).toBe(shown.length);
  });

  it('shows many photos in two rows that can be moved by keyboard', () => {
    const { container } = render(<PhotoRow />);
    const rows = [...container.querySelectorAll<HTMLElement>('[role="group"]')];
    expect(rows).toHaveLength(2);
    expect(rows.every((row) => row.tabIndex === 0 && row.getAttribute('aria-label'))).toBe(true);
    expect(PHOTOS.length).toBeGreaterThanOrEqual(24);
  });

  it('leaves out photos shown elsewhere on the home page', () => {
    const names = (photos: { src: string }[]) => photos.map((p) => p.src.split('/').pop());
    const gallery = names([lifeTogether, worshipTeam, sundayInvite, youthTogether[0], ...missionPhotos, ...gatheringPhotos]);
    expect(names(PHOTOS).filter((name) => gallery.includes(name))).toEqual([]);
  });
});
