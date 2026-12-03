import { church } from '@/content/church';
import { column, rule } from '@/lib/pill';

// The church's tagline above a group photo. The photo is shown no larger than
// its own pixels, so it stays sharp.
const ChurchFamily = () => (
  <section className={column}>
    <div className={rule}>
    <h2 className="text-3xl font-semibold tracking-[-0.025em] [text-wrap:balance]">{church.tagline}</h2>
    <p className="mt-2 text-muted-foreground [text-wrap:balance]">
      Worship with us on Sundays at {church.services[0].time}, and at our gatherings during the week.
    </p>
    <img
      src="/photos/congregation-people.jpg"
      alt="The church family gathered together"
      width={1570}
      height={632}
      loading="lazy"
      className="mt-5 h-auto w-full rounded-3xl"
    />
    </div>
  </section>
);

export default ChurchFamily;
