import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import logo from '@/assets/net_logo.png';
import { church } from '@/content/church';
import { softPill } from '@/lib/pill';
import { cn } from '@/lib/utils';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/youth', label: 'Youth' },
  { to: '/contact', label: 'Contact' },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-full px-4 py-2 text-sm transition-colors',
    isActive ? 'bg-foreground/[0.07] text-foreground' : 'text-foreground/65 hover:text-foreground',
  );

// Full width and see-through at the top of the page; once you scroll it becomes a floating pill.
const Header = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-2 sm:px-4">
      <div
        className={cn(
          'mx-auto flex h-14 items-center justify-between gap-4 border pr-2 transition-all duration-500',
          scrolled
            ? 'mt-2.5 max-w-6xl rounded-full border-foreground/[0.07] bg-white/90 pl-4 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.28)] backdrop-blur-xl'
            : 'mt-1 max-w-6xl rounded-full border-transparent pl-3 md:pl-4 xl:px-8',
        )}
      >
        <Link to="/" className="flex items-center gap-2 rounded-full">
          <img src={logo} alt="" className="h-8 w-8" />
          <span className="text-[17px] font-semibold tracking-[-0.01em]">{church.name}</span>
        </Link>
        <nav aria-label="Main" className="hidden gap-0.5 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <a className={`${softPill} hidden h-10 px-5 text-sm md:inline-flex`} href={church.facebookUrl} target="_blank" rel="noreferrer">
          Watch online
        </a>
        <button
          type="button"
          className="rounded-full p-2.5 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav aria-label="Mobile" className="mt-1 flex flex-col gap-1 rounded-3xl border border-foreground/[0.07] bg-white p-3 shadow-lg duration-200 animate-in fade-in slide-in-from-top-2 motion-reduce:animate-none md:hidden">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end className={(s) => cn(linkClass(s), 'py-3')} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          <a className={`${softPill} mt-1 h-11 text-sm`} href={church.facebookUrl} target="_blank" rel="noreferrer">
            Watch online
          </a>
        </nav>
      )}
    </header>
  );
};

export default Header;
