import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '@/App';
import { gatheringPhotos } from '@/content/photos';
import { nextGathering } from '@/lib/schedule';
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

  it('leaves the full mission statements to the About page', () => {
    const { container } = open('/');
    for (const { text } of church.mission) expect(container.textContent).not.toContain(text);
  });

  it('camp registration is closed', () => {
    const page = (name: string) => readFileSync(`public/anchored/${name}.html`, 'utf8');
    expect(page('register')).toContain('Registration is closed');
    expect(page('register')).not.toMatch(/<form|<input|<script/);
    expect(page('index')).not.toContain('register.html');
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

  it.each(['/', '/contact'])('%s lists the whole week by day, in order of time', (path) => {
    open(path);
    const section = screen.getByRole('heading', { name: 'Service times' }).closest('section')!;
    const days = [...section.querySelectorAll('div > ul > li')].map((li) => li.textContent);
    expect(days).toHaveLength(5);
    expect(days[0]).toMatch(/Sunday9:00 AM Worship service5:30 PM Worship night First Sunday of the month$/);
    expect(days[1]).toMatch(/Tuesday5:00–6:00 AM Men’s discipleship5:30–6:30 PM Prayer meeting$/);
    expect(days[2]).toMatch(/Wednesday5:30–6:30 PM Midweek service$/);
    expect(days[3]).toMatch(/Thursday5:30–6:30 PM Prayer meeting$/);
    expect(days[4]).toMatch(/Saturday10:00 AM Prayer and fasting Second Saturday of the month1:00–2:00 PM Women’s intercession2:30 PM Youth fellowship$/);
  });

  it.each(['/', '/contact'])('%s shows the next gathering beside its photo, with the only highlight', (path) => {
    const { container } = open(path);
    const next = nextGathering(church.services)!;
    const panel = container.querySelector('[data-next]')!;
    expect(panel.textContent).toBe(`Next gathering${next.service.name}${next.day}${next.service.time}`);
    expect(panel.querySelector('img')!.getAttribute('src')).toBe(gatheringPhotos[church.services.indexOf(next.service)].src);
    expect(panel.querySelector('svg')).not.toBeNull();
    const section = panel.closest('section')!;
    expect(section.querySelector('li svg')).toBeNull();
    const current = section.querySelectorAll('li[aria-current]');
    expect(current).toHaveLength(1);
    expect(current[0].textContent).toContain(next.service.name);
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
