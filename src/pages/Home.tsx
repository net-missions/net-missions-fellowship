import { Link } from 'react-router-dom';
import { church } from '@/content/church';
import { darkPill, column, rule } from '@/lib/pill';
import Hero from '@/components/Hero';
import ServiceTimes from '@/components/ServiceTimes';
import WatchOnline from '@/components/WatchOnline';
import ChurchFamily from '@/components/ChurchFamily';
import YouthCamp from '@/components/YouthCamp';
import FindUs from '@/components/FindUs';

const Home = () => (
  <>
    <Hero />
    <section id="services" className={`${column} scroll-mt-24 py-12`}>
      <h2 className="mb-6 text-3xl font-semibold tracking-[-0.025em]">Service times</h2>
      <ServiceTimes />
    </section>
    <ChurchFamily />
    <YouthCamp />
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
  </>
);

export default Home;
