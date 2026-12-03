import { church } from '@/content/church';

// Every regular gathering. The first one is set large; the rest are a plain list.
const ServiceTimes = () => {
  const [main, ...others] = church.services;

  return (
    <dl className="grid gap-6 text-left sm:grid-cols-[2fr_3fr] sm:items-center sm:gap-10">
      <div>
        <dt className="text-muted-foreground">{main.name}</dt>
        <dd className="mt-1">
          <span className="block text-xl font-medium">{main.day}</span>{' '}
          <span className="block text-6xl font-semibold tracking-[-0.04em]">{main.time}</span>
        </dd>
      </div>
      <div className="divide-y divide-border">
        {others.map((service) => (
          <div key={service.name} className="flex items-center justify-between gap-4 py-3">
            <dt>
              <span className="block font-medium">{service.name}</span>{' '}
              <span className="block text-sm text-muted-foreground">{service.day}</span>
            </dt>
            <dd className="whitespace-nowrap font-semibold">{service.time}</dd>
          </div>
        ))}
      </div>
    </dl>
  );
};

export default ServiceTimes;
