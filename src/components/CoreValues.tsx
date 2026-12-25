import { church } from '@/content/church';
import { column, title } from '@/lib/pill';

// The core values, set large over sea water from the church's own baptism photos.
const CoreValues = () => (
  <section className="relative isolate overflow-hidden bg-deep text-white">
    <img
      src="/photos/gallery/sea-water.jpg"
      alt=""
      loading="lazy"
      decoding="async"
      className="absolute inset-0 -z-20 h-full w-full object-cover"
    />
    <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(18_50_70/0.95),rgb(18_50_70/0.74))]" />
    <div className={`${column} py-20 md:py-28`}>
      <h2 className="text-xl md:text-2xl">Core values</h2>
      <ul className="mt-6 grid gap-x-10 gap-y-3 md:mt-8 md:grid-flow-col md:grid-cols-2 md:grid-rows-4 md:gap-y-5">
        {church.coreValues.map((value) => (
          <li key={value} className={title}>{value}</li>
        ))}
      </ul>
    </div>
  </section>
);

export default CoreValues;
