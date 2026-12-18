import { Link } from 'react-router-dom';
import { church } from '@/content/church';
import { darkPill, column, rule } from '@/lib/pill';
import Hero from '@/components/Hero';
import ServiceTimes from '@/components/ServiceTimes';
import WatchOnline from '@/components/WatchOnline';
import NetScene from '@/components/NetScene';
import FindUs from '@/components/FindUs';
import SketchGallery from '@/components/SketchGallery';
import { lifeTogether } from '@/content/photos';
import SundayInvite from '@/components/SundayInvite';

const Home = () => (
  <>
    <Hero />
    <section id="services" className={`${column} scroll-mt-24 py-12`}>
      <h2 className="mb-6 text-3xl font-semibold tracking-[-0.025em]">Service times</h2>
      <ServiceTimes />
    </section>
    <NetScene />
    <SketchGallery title="Life together" gallery={lifeTogether} />
    <WatchOnline />
    <FindUs />
    <section className={column}>
      <div className={`${rule} flex items-center justify-between gap-4`}>
        <div>
          <h2 className="text-3xl font-semibold tracking-[-0.025em]">Net Youth</h2>
          <p className="mt-1 text-muted-foreground">The youth ministry of our church.</p>
        </div>
        <Link className={`${darkPill} h-10 shrink-0 px-5 text-sm`} to="/youth">
          About Net Youth
        </Link>
      </div>
    </section>
    <SundayInvite />
  </>
);

export default Home;
