import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/App';
import { church } from '@/content/church';

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
const h1 = () => screen.getByRole('heading', { level: 1 }).textContent;

const pages: [string, RegExp][] = [
  ['/', /Net Missions\s+Fellowship/],
  ['/about', /About us/],
  ['/youth', /Net Youth/],
  ['/contact', /Contact us/i],
];

describe('site', () => {
  it.each(pages)('%s shows its heading', (path, heading) => {
    open(path);
    expect(h1()).toMatch(heading);
  });

  it.each(['/donate', '/give'])('sends the old %s address to the home page', (path) => {
    open(path);
    expect(h1()).toMatch(/Net Missions\s+Fellowship/);
  });

  it.each(pages)('%s does not ask for building funds', (path) => {
    const { container } = open(path);
    expect(container.textContent).not.toMatch(/building fund|new church building|₱|donat|\bgive\b/i);
  });

  it('/about shows the vision, every mission point and every core value', () => {
    const { container } = open('/about');
    for (const text of [church.vision, ...church.mission.map((m) => m.text), ...church.coreValues]) {
      expect(container.textContent).toContain(text);
    }
    expect(church.coreValues).toHaveLength(8);
  });

  it.each(['/about', '/youth', '/contact', '/nope'])('%s opens with its name over a photo', (path) => {
    open(path);
    const opening = screen.getByRole('heading', { level: 1 }).parentElement!;
    expect(opening.querySelector('img')?.getAttribute('alt')).toBeTruthy();
  });

  it('shows a not found page for unknown addresses', () => {
    open('/nope');
    expect(h1()).toMatch(/not found/i);
  });

  it.each(pages)('%s has no placeholder content and no form', (path) => {
    const { container } = open(path);
    expect(container.textContent).not.toMatch(/Faith Avenue|555|501\(c\)|Sarah Johnson|2024/);
    expect(container.querySelector('form, input')).toBeNull();
  });

  it.each(pages)('%s has no dead links', (path) => {
    const { container } = open(path);
    container.querySelectorAll('a').forEach((a) => {
      expect(a.getAttribute('href')).not.toMatch(/^#?$/);
    });
  });

  it.each(['/', '/contact'])('%s lists every regular gathering', (path) => {
    const { container } = open(path);
    for (const text of [
      /Worship service.*Sundays.*9:00 AM/,
      /Midweek service.*Wednesdays.*5:30 PM.*until 6:30 PM/,
      /Prayer meeting.*Tuesdays and Thursdays.*5:30 PM.*until 6:30 PM/,
      /Youth fellowship.*Saturdays.*2:30 PM/,
      /Men’s discipleship.*Tuesdays.*5:00 AM.*until 6:00 AM/,
      /Women’s intercession.*Saturdays.*1:00 PM.*until 2:00 PM/,
      /Worship night.*First Sunday of the month.*5:30 PM/,
      /Prayer and fasting.*Second Saturday of the month.*10:00 AM/,
    ]) {
      expect(container.textContent).toMatch(text);
    }
  });

  it.each(['/', '/contact'])('%s points out one coming gathering', (path) => {
    expect(open(path).container.textContent?.match(/Next one is/g)).toHaveLength(1);
  });

  it.each(['/', '/contact'])('%s marks the time of the coming gathering only, and shows each beside a photo', (path) => {
    const { container } = open(path);
    const times = container.querySelector('dl')!;
    expect(times.querySelectorAll('img')).toHaveLength(church.services.length);
    const marked = [...times.querySelectorAll('dd')].filter((dd) => dd.querySelector('svg'));
    expect(marked).toHaveLength(1);
    expect(marked[0].textContent).toMatch(/Next one is/);
  });

  it('gives the Sunday invitation and directions in the opening of the home page', () => {
    open('/');
    const hero = screen.getByRole('heading', { level: 1 }).closest('section')!;
    expect(hero.textContent).toMatch(/Sundays at 9:00 AM/);
    expect(within(hero).getByRole('link', { name: 'Get directions' }).getAttribute('href')).toBe(church.directionsUrl);
  });

  it.each(['/', '/youth'])('%s has no youth camp notice', (path) => {
    expect(open(path).container.textContent).not.toMatch(/Anchored|Youth Camp/);
  });

  it('links to every page from the header', () => {
    open('/');
    const hrefs = within(screen.getByRole('banner'))
      .getAllByRole('link')
      .map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(expect.arrayContaining(['/', '/youth', '/contact']));
  });

  it('closes the mobile menu and scrolls to the top after choosing a page', () => {
    open('/');
    fireEvent.click(screen.getByRole('button', { name: /open menu/i }));
    const menu = screen.getByRole('navigation', { name: /mobile/i });
    vi.mocked(window.scrollTo).mockClear();
    fireEvent.click(within(menu).getByRole('link', { name: 'Contact' }));
    expect(screen.queryByRole('navigation', { name: /mobile/i })).toBeNull();
    expect(h1()).toMatch(/Contact us/i);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
