import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Placeholder from '@/components/Placeholder';
import { placeholderFor } from '@/content/subdomains';

describe('subdomain placeholders', () => {
  it.each([
    ['finance.netmissionsfellowship.com', 'Finance'],
    ['admin.netmissionsfellowship.com', 'Admin'],
    ['discipleship.netmissionsfellowship.com', 'Discipleship'],
    ['finance.localhost', 'Finance'],
  ])('%s gets its own page', (host, name) => {
    expect(placeholderFor(host)?.name).toBe(name);
  });

  it.each(['netmissionsfellowship.com', 'www.netmissionsfellowship.com', 'net-missions-fellowship.vercel.app', 'localhost'])(
    '%s shows the church website',
    (host) => {
      expect(placeholderFor(host)).toBeUndefined();
    },
  );

  it('says it is being built, links back to the website and asks for nothing', () => {
    const { container, unmount } = render(<Placeholder {...placeholderFor('finance.localhost')!} />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Finance');
    expect(container.textContent).toMatch(/being built/i);
    expect(screen.getByRole('link', { name: /church website/i }).getAttribute('href')).toBe('https://netmissionsfellowship.com');
    expect(container.querySelector('form, input, button')).toBeNull();
    expect(document.title).toBe('Finance | Net Missions Fellowship');
    expect(document.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex');
    unmount();
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
  });
});
