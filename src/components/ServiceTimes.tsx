import { useEffect, useState } from 'react';
import Marked from '@/components/Marked';
import { church } from '@/content/church';
import { gatheringPhotos } from '@/content/photos';
import { hoursOf, nextGathering, weekOf } from '@/lib/schedule';

const useNext = () => {
  const [next, setNext] = useState(() => nextGathering(church.services));
  useEffect(() => {
    const timer = window.setInterval(() => setNext(nextGathering(church.services)), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return next;
};

const week = weekOf(church.services);

// Answers two questions on one screen: when the next gathering is, beside a photo of it, and what
// is on each day of the week. Only the next one's time gets the straw brush, so the list stays calm.
const ServiceTimes = () => {
  const next = useNext();
  const photo = next && gatheringPhotos[church.services.indexOf(next.service)];

  return (
    <div className="grid gap-5 md:grid-cols-12 md:gap-10 lg:gap-12">
      {next && photo && (
        <div data-next className="relative isolate min-h-[12.5rem] overflow-hidden rounded-2xl bg-deep p-5 text-white md:col-span-5 md:flex md:flex-col md:justify-end md:p-8">
          <img
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: photo.position }}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(18_50_70/0.94),rgb(18_50_70/0.78)_50%,rgb(18_50_70/0.2))] md:bg-[linear-gradient(to_top,rgb(18_50_70/0.96),rgb(18_50_70/0.84)_40%,rgb(18_50_70/0.05)_74%)]"
          />
          <h3 className="text-base md:text-lg">Next gathering</h3>
          <p className="mt-1 text-2xl font-semibold leading-tight tracking-[-0.02em] md:text-3xl">{next.service.name}</p>
          <p className="mt-1 text-lg first-letter:uppercase md:text-xl">{next.day}</p>
          <p className="mt-4 text-5xl font-semibold leading-none tracking-[-0.04em] text-foreground lg:text-6xl">
            <Marked key={next.service.name}>{next.service.time}</Marked>
          </p>
        </div>
      )}
      <ul className="divide-y divide-foreground/10 md:col-span-7">
        {week.map(({ day, weekday, services }) => (
          <li key={day} className="grid grid-cols-[3rem_1fr] py-3 first:pt-0 last:pb-0 md:grid-cols-[7rem_1fr] md:text-lg">
            <h3 className="font-semibold">
              <span aria-hidden className="md:hidden">
                {day.slice(0, 3)}
              </span>
              <span className="sr-only md:not-sr-only">{day}</span>
            </h3>
            <ul className="space-y-2">
              {services.map((service) => {
                const isNext = next?.service === service && next.weekday === weekday;
                return (
                  <li key={service.name} aria-current={isNext || undefined} className="grid grid-cols-[7rem_1fr] md:grid-cols-[8.5rem_1fr]">
                    <span className="font-semibold tabular-nums tracking-[-0.01em]">{hoursOf(service)}</span>{' '}
                    <span>
                      {service.name}
                      {service.on.nth && <span className="block text-sm text-muted-foreground lg:ml-1.5 lg:inline lg:whitespace-nowrap"> {service.day}</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ServiceTimes;
