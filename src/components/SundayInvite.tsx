import { ArrowRight } from 'lucide-react';
import { church } from '@/content/church';
import { pill } from '@/lib/pill';

// The closing invitation on the home page: a red band with one line drawing of the
// church family behind the words.
const SundayInvite = () => (
  <section className="bg-hero relative isolate mt-12 flex min-h-[70svh] flex-col justify-center overflow-hidden px-4 py-24 text-white">
    <img
      src="/photos/sketch/sunday.webp"
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute inset-0 -z-10 h-full w-full object-cover opacity-45"
    />
    <div className="mx-auto max-w-3xl text-center">
      <h2 className="text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">See you this Sunday</h2>
      <p className="mt-5 text-lg text-white/85 sm:text-xl">
        {church.services[0].day} at {church.services[0].time} in Greenvalley, {church.city}.
      </p>
      <a
        className={`${pill} mt-8 h-12 bg-white px-7 text-foreground hover:bg-white/90`}
        href={church.directionsUrl}
        target="_blank"
        rel="noreferrer"
      >
        Get directions <ArrowRight className="h-4 w-4" />
      </a>
    </div>
  </section>
);

export default SundayInvite;
