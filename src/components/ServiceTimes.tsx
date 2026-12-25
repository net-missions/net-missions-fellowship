import { useEffect, useState } from 'react';
import Marked from '@/components/Marked';
import { church } from '@/content/church';
import { gatheringPhotos } from '@/content/photos';
import { nextGathering } from '@/lib/schedule';

const useNext = () => {
  const [next, setNext] = useState(() => nextGathering(church.services));
  useEffect(() => {
    const timer = window.setInterval(() => setNext(nextGathering(church.services)), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return next;
};

// Every regular gathering beside a photo of the church at one, with the coming one marked. The first is set large,
// in white over the deep blue of the opening scene; then come three in a row, and four smaller ones.
const ServiceTimes = () => {
  const [main, ...others] = church.services;
  const [mainPhoto, ...photos] = gatheringPhotos;
  const next = useNext();
  const isNext = (name: string) => next?.service.name === name;
  const upcoming = (name: string) => isNext(name) && <span className="mt-4 block font-medium">Next one is {next?.day}</span>;

  return (
    <dl className="grid gap-x-6 gap-y-6 md:grid-cols-12 md:gap-y-10">
      <div className="relative isolate h-[32rem] overflow-hidden rounded-2xl bg-deep p-6 text-white sm:p-8 md:col-span-12 md:h-[31rem] md:p-10">
        <dt className="text-xl md:text-2xl">
          <img
            src={mainPhoto.src}
            alt={mainPhoto.alt}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: mainPhoto.position }}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(18_50_70/0.94),rgb(18_50_70/0.8)_38%,rgb(18_50_70/0.1)_66%)] md:bg-[linear-gradient(to_right,rgb(18_50_70/0.94),rgb(18_50_70/0.78)_36%,rgb(18_50_70/0.05)_68%)]"
          />
          {main.name}
        </dt>
        <dd className="mt-1">
          <span className="block text-2xl font-medium md:text-3xl">{main.day}</span>{' '}
          <span className="mt-3 block text-[clamp(3.75rem,8.6vw,6.5rem)] font-semibold leading-none tracking-[-0.04em]">
            {isNext(main.name) ? (
              <Marked>
                <span className="text-foreground">{main.time}</span>
              </Marked>
            ) : (
              main.time
            )}
          </span>
          {upcoming(main.name)}
        </dd>
      </div>
      {others.map((service, i) => (
        <div key={service.name} className={`relative flex min-h-32 flex-col justify-center pl-[9.25rem] md:block md:pl-0 ${i < 3 ? 'md:col-span-4' : 'md:col-span-3'}`}>
          <dt>
            <img
              src={photos[i].src}
              alt={photos[i].alt}
              loading="lazy"
              decoding="async"
              style={{ objectPosition: photos[i].position }}
              className="absolute inset-y-0 left-0 h-full w-32 rounded-2xl object-cover md:static md:mb-5 md:aspect-[3/2] md:h-auto md:w-full"
            />
            <span className="block text-xl font-medium">{service.name}</span>{' '}
            <span className="block text-muted-foreground">{service.day}</span>
          </dt>
          <dd>
            <span className="mt-2 block text-3xl font-semibold leading-none tracking-[-0.03em] md:mt-3 md:text-3xl lg:text-4xl">
              {isNext(service.name) ? <Marked>{service.time}</Marked> : service.time}
            </span>
            {service.ends && <span className="mt-1.5 block text-muted-foreground">until {service.ends}</span>}
            {upcoming(service.name)}
          </dd>
        </div>
      ))}
    </dl>
  );
};

export default ServiceTimes;
