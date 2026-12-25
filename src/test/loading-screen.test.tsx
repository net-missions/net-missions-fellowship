import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render } from '@testing-library/react';
import LoadingScreen, { LOADER_SEEN_KEY } from '@/components/LoadingScreen';

const loader = () => document.querySelector('[data-loader]');

describe('loading screen', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => {
    vi.useRealTimers();
    delete (window as Partial<Window>).matchMedia;
    document.body.style.overflow = '';
  });

  it('shows the logo and the church name without photos, and locks scrolling', () => {
    render(<LoadingScreen />);
    expect(loader()).not.toBeNull();
    const images = [...loader()!.querySelectorAll('img')].map((img) => img.getAttribute('src') ?? '');
    expect(images.some((src) => /flame/.test(src))).toBe(true);
    expect(images.every((src) => !/photos/.test(src))).toBe(true);
    expect(loader()?.textContent).toMatch(/Net\s+Missions\s+Fellowship/);
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('opens under water, with the city marked by the straw brush', () => {
    render(<LoadingScreen />);
    expect(loader()!.querySelector('[data-sea]')).not.toBeNull();
    const city = loader()!.querySelector('[data-city]')!;
    expect(city.textContent).toBe('Iligan City');
    expect(city.querySelector('svg')).not.toBeNull();
  });

  it('closes on click and gives scrolling back', () => {
    render(<LoadingScreen />);
    fireEvent.click(loader()!);
    expect(loader()).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('closes on Escape', () => {
    render(<LoadingScreen />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(loader()).toBeNull();
  });

  it('always closes on its own within seven seconds', () => {
    vi.useFakeTimers();
    render(<LoadingScreen />);
    act(() => vi.advanceTimersByTime(6500));
    expect(loader()).toBeNull();
  });

  it('shows only once per browser session', () => {
    const first = render(<LoadingScreen />);
    expect(sessionStorage.getItem(LOADER_SEEN_KEY)).toBe('1');
    first.unmount();
    render(<LoadingScreen />);
    expect(loader()).toBeNull();
  });

  it('does not show when the visitor prefers reduced motion', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
    render(<LoadingScreen />);
    expect(loader()).toBeNull();
  });
});
