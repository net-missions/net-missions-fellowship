import { ArrowDown, ArrowRight } from 'lucide-react';
import { church } from '@/content/church';
import { darkPill, softPill } from '@/lib/pill';
import PhotoWall from '@/components/PhotoWall';

const Hero = () => {
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-center overflow-hidden px-4 py-24">
      <div className="absolute inset-0 -z-10">
        <PhotoWall />
      </div>
      <div className="mx-auto max-w-4xl text-center">
        <h1 className="text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-7xl md:text-[5.25rem]">
          Net Missions <br />
          <span className="text-primary">Fellowship</span>
        </h1>

        <p className="mt-6 text-lg leading-relaxed text-foreground/75 sm:text-xl">
          <span className="block">
            Join us {church.services[0].day} at {church.services[0].time}
          </span>
          <span className="block">in Greenhills, {church.city}.</span>
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
          <a className={`${darkPill} h-12 px-7`} href={church.directionsUrl} target="_blank" rel="noreferrer">
            Get directions <ArrowRight className="h-4 w-4" />
          </a>
          <a className={`${softPill} h-12 bg-white/80 px-7 backdrop-blur hover:bg-white`} href="#services">
            See service times <ArrowDown className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
