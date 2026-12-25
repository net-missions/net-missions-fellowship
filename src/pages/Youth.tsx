import CoverPhoto from '@/components/CoverPhoto';
import Marked from '@/components/Marked';
import PageIntro from '@/components/PageIntro';
import { church } from '@/content/church';
import { youthTogether, youthWorship } from '@/content/photos';
import { column, mainPill } from '@/lib/pill';

const fellowship = church.services.find(({ name }) => name === 'Youth fellowship');
const box = 'relative aspect-[3/2] overflow-hidden rounded-2xl bg-secondary';

const Youth = () => {
  const [friends, ...others] = youthTogether;
  return (
    <>
      <PageIntro title="Net Youth" photo={youthWorship}>The youth ministry of {church.name}.</PageIntro>
      <div className={`${column} grid gap-4 py-20 md:grid-cols-2 md:gap-5 md:py-28`}>
        <div className="flex flex-col items-start justify-center pb-10 md:pb-0 md:pr-10">
          {fellowship && (
            <div className="mb-8">
              <h2 className="text-xl text-muted-foreground md:text-2xl">{fellowship.name}</h2>
              <p className="mt-1 text-2xl font-medium md:text-3xl">{fellowship.day}</p>
              <p className="mt-4 pl-1.5 text-[clamp(3.25rem,7vw,5.25rem)] font-semibold leading-none tracking-[-0.04em]">
                <Marked>{fellowship.time}</Marked>
              </p>
            </div>
          )}
          <p className="text-xl leading-snug">
            For gatherings and announcements, follow Net Youth on Facebook or send them a message there.
          </p>
          <a className={`${mainPill} mt-6 h-12 px-6`} href={church.youthFacebookUrl} target="_blank" rel="noreferrer">
            Visit Net Youth on Facebook
          </a>
        </div>
        <div className={box}>
          <CoverPhoto photo={friends} />
        </div>
        {others.map((photo) => (
          <div key={photo.src} className={box}>
            <CoverPhoto photo={photo} />
          </div>
        ))}
      </div>
    </>
  );
};

export default Youth;
