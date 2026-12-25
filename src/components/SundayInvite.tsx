import CoverPhoto from '@/components/CoverPhoto';
import WaterEdge from '@/components/WaterEdge';
import { church } from '@/content/church';
import { sundayInvite } from '@/content/photos';
import { column, mainPill } from '@/lib/pill';

// The closing invitation on the home page: faces from a service, with the words below them.
const SundayInvite = () => (
  <section className="relative isolate flex min-h-[max(38rem,92svh)] flex-col justify-end overflow-hidden bg-deep text-white">
    <div className="absolute inset-0 -z-10">
      <CoverPhoto photo={sundayInvite} />
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(18_50_70/0.96),rgb(18_50_70/0.84)_30%,rgb(18_50_70/0)_64%)]" />
    </div>
    <WaterEdge />
    <div className={`${column} pb-14 md:pb-20`}>
      <h2 className="text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">See you this Sunday</h2>
      <p className="mt-4 text-lg sm:text-xl">
        {church.services[0].day} at {church.services[0].time} in Greenvalley, {church.city}.
      </p>
      <a className={`${mainPill} mt-7 h-12 px-7`} href={church.directionsUrl} target="_blank" rel="noreferrer">
        Get directions
      </a>
    </div>
  </section>
);

export default SundayInvite;
