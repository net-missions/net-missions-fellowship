import PageIntro from '@/components/PageIntro';
import FindUs from '@/components/FindUs';
import ServiceTimes from '@/components/ServiceTimes';
import { church } from '@/content/church';
import { darkPill, softPill } from '@/lib/pill';

const Contact = () => (
  <>
    <PageIntro title="Contact us">Send us an email or a message on Facebook.</PageIntro>
    <div className="flex flex-col items-center justify-center gap-2.5 px-4 pt-4 sm:flex-row">
      <a className={`${darkPill} h-12 px-7`} href={`mailto:${church.email}`}>
        {church.email}
      </a>
      <a className={`${softPill} h-12 px-7`} href={church.facebookUrl} target="_blank" rel="noreferrer">
        Message us on Facebook
      </a>
    </div>
    <div className="mx-auto max-w-3xl px-4 pt-10">
      <ServiceTimes />
    </div>
    <FindUs />
  </>
);

export default Contact;
