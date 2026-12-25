import JoinUs from '@/components/JoinUs';
import LifeTogether from '@/components/LifeTogether';
import Mission from '@/components/Mission';
import NetScene from '@/components/NetScene';
import ServiceTimes from '@/components/ServiceTimes';
import SundayInvite from '@/components/SundayInvite';
import YouthInvite from '@/components/YouthInvite';
import { column, title } from '@/lib/pill';

const Home = () => (
  <>
    <NetScene />
    <section id="services" className={`${column} scroll-mt-16 py-20 md:py-28`}>
      <h2 className={`${title} mb-10`}>Service times</h2>
      <ServiceTimes />
    </section>
    <JoinUs />
    <LifeTogether />
    <Mission />
    <YouthInvite />
    <SundayInvite />
  </>
);

export default Home;
