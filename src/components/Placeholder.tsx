import { useEffect } from 'react';
import logo from '@/assets/net_logo.png';
import { church } from '@/content/church';
import { darkPill } from '@/lib/pill';

const WEBSITE = 'https://netmissionsfellowship.com';

const Placeholder = ({ name, about }: { name: string; about: string }) => {
  useEffect(() => {
    document.title = `${name} | ${church.name}`;
    // Keep unfinished pages out of search results.
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, [name]);

  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center px-6 py-16 text-center">
      <img src={logo} alt="" width={500} height={500} className="h-24 w-24" />
      <p className="mt-6 text-muted-foreground">{church.name}</p>
      <h1 className="mt-1 text-5xl font-semibold tracking-[-0.04em] sm:text-7xl">{name}</h1>
      <p className="mt-5 max-w-md text-lg text-foreground/75 [text-wrap:balance]">
        This page is being built. {about}
      </p>
      <a className={`${darkPill} mt-8 h-12 px-7`} href={WEBSITE}>
        Go to the church website
      </a>
    </main>
  );
};

export default Placeholder;
