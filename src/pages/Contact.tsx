import ChurchMap from '@/components/ChurchMap';
import PageIntro from '@/components/PageIntro';
import RouteSteps from '@/components/RouteSteps';
import ServiceTimes from '@/components/ServiceTimes';
import { church } from '@/content/church';
import { contactOpening } from '@/content/photos';
import { column, mainPill, softPill, title, whitePill } from '@/lib/pill';

const Contact = () => (
  <>
    <PageIntro title="Contact us" photo={contactOpening}>
      <p>Send us an email or a message on Facebook.</p>
      <div className="mt-6 flex flex-col items-start gap-3 lg:flex-row">
        <a className={`${mainPill} h-12 px-6`} href={`mailto:${church.email}`}>
          {church.email}
        </a>
        <a className={`${whitePill} h-12 px-6`} href={church.facebookUrl} target="_blank" rel="noreferrer">
          Message us on Facebook
        </a>
      </div>
    </PageIntro>
    <section className={`${column} pt-20 md:pt-28`}>
      <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <h2 className={title}>Find us</h2>
          <p className="mt-2 text-lg text-muted-foreground">{church.address}</p>
        </div>
        <a className={`${softPill} h-12 px-6`} href={church.directionsUrl} target="_blank" rel="noreferrer">
          Get directions
        </a>
      </div>
      <ChurchMap className="h-80 md:h-[28rem]" />
      <RouteSteps />
    </section>
    <section className={`${column} py-20 md:py-28`}>
      <h2 className={`${title} mb-6 md:mb-8`}>Service times</h2>
      <ServiceTimes />
    </section>
  </>
);

export default Contact;
