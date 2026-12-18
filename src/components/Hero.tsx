import { church } from '@/content/church';
import { darkPill, softPill } from '@/lib/pill';
import PhotoRow from '@/components/PhotoRow';

const Hero = () => (
  <section className="flex flex-col lg:min-h-[100svh] overflow-hidden pt-24 md:pt-28">
    <div className="mx-auto w-full max-w-[96rem] px-5 md:px-[4vw]">
      <h1 className="text-[clamp(3.25rem,16.5vw,6.5rem)] font-semibold leading-[0.94] tracking-[-0.055em] md:whitespace-nowrap md:text-[min(9.5vw,9.1rem)] [word-spacing:0.05em]">
        Net Missions <span className="text-primary">Fellowship</span>
      </h1>
      <div className="mt-5 flex flex-col gap-5 md:mt-6 md:flex-row md:items-center md:justify-between">
        <p className="max-w-[22em] text-balance text-lg leading-snug text-foreground/75 md:text-xl">
          Join us {church.services[0].day} at {church.services[0].time} in Greenvalley, {church.city}.
        </p>
        <div className="flex gap-2.5">
          <a className={`${darkPill} h-12 px-5 sm:px-7`} href={church.directionsUrl} target="_blank" rel="noreferrer">
            Get directions
          </a>
          <a className={`${softPill} h-12 px-5 sm:px-7`} href="#services">
            See service times
          </a>
        </div>
      </div>
    </div>
    <PhotoRow />
  </section>
);

export default Hero;
