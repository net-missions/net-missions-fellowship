import PageIntro from '@/components/PageIntro';
import SketchGallery from '@/components/SketchGallery';
import { journey } from '@/content/photos';
import { church } from '@/content/church';
import { column, rule } from '@/lib/pill';

const heading = 'text-3xl font-semibold tracking-[-0.025em]';

const About = () => (
  <>
    <PageIntro title="About us">Our vision, mission and core values.</PageIntro>
    <div className={`${column} pt-10`}>
      <section className={rule}>
        <h2 className={heading}>Vision</h2>
        <p className="mt-4 text-3xl font-medium leading-snug tracking-[-0.02em] text-primary [text-wrap:balance] sm:text-4xl">
          {church.vision}
        </p>
      </section>
      <section className={rule}>
        <h2 className={heading}>Mission</h2>
        <ul className="mt-2 divide-y divide-border">
          {church.mission.map((item) => (
            <li key={item} className="py-4 text-lg leading-relaxed text-foreground/80">
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section className={rule}>
        <h2 className={heading}>Core values</h2>
        <ul className="mt-6 grid grid-flow-col grid-rows-4 gap-x-6 gap-y-4 text-lg font-medium sm:grid-rows-3">
          {church.coreValues.map((value) => (
            <li key={value}>{value}</li>
          ))}
        </ul>
      </section>
    </div>
    <SketchGallery title="Our journey" gallery={journey} />
  </>
);

export default About;
