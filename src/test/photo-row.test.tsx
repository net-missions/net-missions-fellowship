import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import PhotoRow, { PHOTOS } from '@/components/PhotoRow';
import { lifeTogether } from '@/content/photos';

describe('hero photo row', () => {
  it.each(PHOTOS)('$src is in the public folder', ({ src }) => {
    expect(existsSync(`public${src}`)).toBe(true);
  });

  it('shows each photo once', () => {
    const { container } = render(<PhotoRow />);
    const shown = [...container.querySelectorAll('img')].map((img) => img.getAttribute('src'));
    expect(shown).toEqual(PHOTOS.map((p) => p.src));
    expect(new Set(shown).size).toBe(shown.length);
  });

  it('leaves out photos shown further down the home page', () => {
    const names = (photos: { src: string }[]) => photos.map((p) => p.src.split('/').pop());
    const gallery = names([lifeTogether.banner, ...lifeTogether.photos]);
    expect(names(PHOTOS).filter((name) => gallery.includes(name))).toEqual([]);
  });
});
