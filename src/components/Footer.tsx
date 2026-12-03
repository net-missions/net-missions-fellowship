import { Link } from 'react-router-dom';
import { church } from '@/content/church';

const link = 'transition-colors hover:text-foreground';

const Footer = () => (
  <footer className="border-t border-foreground/[0.07]">
    <div className="container flex max-w-5xl flex-col justify-between gap-6 px-4 py-10 text-muted-foreground md:flex-row">
      <div>
        <p className="text-lg font-semibold text-foreground">{church.name}</p>
        <p className="mt-1">{church.address}</p>
      </div>
      <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <li><a className={link} href={`mailto:${church.email}`}>{church.email}</a></li>
        <li><a className={link} href={church.facebookUrl} target="_blank" rel="noreferrer">Facebook</a></li>
        <li><Link className={link} to="/contact">Contact us</Link></li>
      </ul>
    </div>
  </footer>
);

export default Footer;
