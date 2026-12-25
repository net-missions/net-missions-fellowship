import CoreValues from '@/components/CoreValues';
import Marked from '@/components/Marked';
import Mission from '@/components/Mission';
import PageIntro from '@/components/PageIntro';
import PhotoGallery from '@/components/PhotoGallery';
import { church } from '@/content/church';
import { aboutOpening, journey } from '@/content/photos';
import { column } from '@/lib/pill';

// The heart of the vision, marked with the brush.
const HEART = 'Transforming Communities';
const [before, after] = church.vision.split(HEART);

const About = () => (
  <>
    <PageIntro title="About us" photo={aboutOpening}>Our vision, mission and core values.</PageIntro>
    <section className={`${column} pt-20 md:pt-28`}>
      <h2 className="text-xl text-muted-foreground md:text-2xl">Our vision</h2>
      <p className="mt-4 max-w-4xl text-[clamp(1.4rem,7.2vw,4rem)] font-semibold leading-[1.2] tracking-[-0.03em]">
        {after === undefined ? (
          church.vision
        ) : (
          <>
            {before}
            <span className="whitespace-nowrap">
              <Marked>{HEART}</Marked>
            </span>
            {after}
          </>
        )}
      </p>
    </section>
    <Mission />
    <CoreValues />
    <PhotoGallery title="Our journey" gallery={journey} />
  </>
);

export default About;
