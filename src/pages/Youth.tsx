import PageIntro from '@/components/PageIntro';
import YouthCamp from '@/components/YouthCamp';
import { church } from '@/content/church';
import { darkPill } from '@/lib/pill';

const Youth = () => (
  <>
    <PageIntro title="Net Youth">The youth ministry of {church.name}.</PageIntro>
    <YouthCamp />
    <div className="mx-auto max-w-3xl px-4 py-14 text-center">
      <p className="mx-auto max-w-xl text-lg [text-wrap:balance]">
        For gatherings and announcements, follow Net Youth on Facebook or send them a message there.
      </p>
      <a className={`${darkPill} mt-6 h-11 px-6`} href={church.youthFacebookUrl} target="_blank" rel="noreferrer">
        Visit Net Youth on Facebook
      </a>
    </div>
  </>
);

export default Youth;
