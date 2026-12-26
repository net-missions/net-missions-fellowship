import CoverPhoto from '@/components/CoverPhoto';
import Marked from '@/components/Marked';
import { church } from '@/content/church';
import { missionPhotos } from '@/content/photos';
import { column, title } from '@/lib/pill';

// The three mission statements on the About page, each beside a photo of the church doing it.
const Mission = () => (
  <section className={`${column} py-20 md:py-28`}>
    <h2 className={title}>Our mission</h2>
    <ul className="mt-10 grid gap-12 md:grid-cols-3 md:gap-8">
      {church.mission.map(({ heading, text }, i) => (
        <li key={heading}>
          <div className="bg-secondary relative aspect-[4/3] overflow-hidden rounded-2xl">
            <CoverPhoto photo={missionPhotos[i]} />
          </div>
          <h3 className="mt-6 pl-1 text-3xl font-semibold leading-none tracking-[-0.03em]">
            <Marked>{heading}</Marked>
          </h3>
          <p className="mt-4 leading-relaxed text-foreground/80">{text}</p>
        </li>
      ))}
    </ul>
  </section>
);

export default Mission;
