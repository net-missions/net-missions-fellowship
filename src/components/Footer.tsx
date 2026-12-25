import { Link } from 'react-router-dom';
import { church } from '@/content/church';
import { column } from '@/lib/pill';

const link = 'inline-block py-1 text-white/75 transition-colors hover:text-white';

const Footer = () => (
  <footer className="bg-deep text-white">
    <div className={`${column} grid gap-10 py-14 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr]`}>
      <div className="sm:col-span-2 md:col-span-1">
        <p className="text-white/75">{church.name}</p>
        <p className="mt-2 max-w-[11em] text-3xl font-semibold leading-[1.1] tracking-[-0.03em] md:text-4xl">{church.tagline}</p>
      </div>
      <ul>
        <li><Link className={link} to="/about">About us</Link></li>
        <li><Link className={link} to="/youth">Net Youth</Link></li>
        <li><Link className={link} to="/contact">Contact us</Link></li>
      </ul>
      <ul>
        <li><a className={link} href={church.directionsUrl} target="_blank" rel="noreferrer">{church.address}</a></li>
        <li><a className={link} href={`mailto:${church.email}`}>{church.email}</a></li>
        <li><a className={link} href={church.facebookUrl} target="_blank" rel="noreferrer">Facebook</a></li>
      </ul>
    </div>
    <p className={`${column} pb-10 text-xs leading-relaxed text-white/60`}>{church.scriptureNotice}</p>
  </footer>
);

export default Footer;
