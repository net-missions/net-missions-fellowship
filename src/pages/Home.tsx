import JoinUs from '@/components/JoinUs';
import LifeTogether from '@/components/LifeTogether';
import Mission from '@/components/Mission';
import NetScene from '@/components/NetScene';
import RideThere from '@/components/RideThere';
import SeaCrossing from '@/components/SeaCrossing';
import ServiceTimes from '@/components/ServiceTimes';
import SundayInvite from '@/components/SundayInvite';
import YouthInvite from '@/components/YouthInvite';
import { column, title } from '@/lib/pill';

const Home = () => (
  <>
    <NetScene />
    <section id="services" className={`${column} scroll-mt-2 pb-6 pt-20 md:scroll-mt-0 md:pb-10 md:pt-28`}>
      <h2 className={`${title} mb-6 md:mb-8`}>Service times</h2>
      <ServiceTimes />
    </section>
    <RideThere />
    <JoinUs />
    <SeaCrossing />
    <LifeTogether />
    <Mission />
    <YouthInvite />
    <SundayInvite />
  </>
);

export default Home;
