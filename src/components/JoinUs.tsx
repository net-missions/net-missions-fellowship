import RouteMap from '@/components/RouteMap';
import { church } from '@/content/church';
import { worshipTeam } from '@/content/photos';
import { column, mainPill, softPill, title } from '@/lib/pill';

// The two ways to be at a service: in the room, or on Facebook.
const JoinUs = () => (
  <>
    <section className={`${column} pb-20 md:pb-28`}>
      <div className="mb-8 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <h2 className={title}>Come in person</h2>
          <p className="mt-2 text-lg text-muted-foreground">{church.address}</p>
        </div>
        <a className={`${mainPill} h-12 px-6`} href={church.directionsUrl} target="_blank" rel="noreferrer">
          Get directions
        </a>
      </div>
      <RouteMap className="h-[min(72svh,30rem)] min-h-[22rem] md:h-[min(80svh,46rem)]" />
    </section>
    <section className={`${column} grid items-center gap-8 pb-4 md:grid-cols-12 md:gap-12 md:pb-10`}>
      <img
        src={worshipTeam.src}
        alt={worshipTeam.alt}
        loading="lazy"
        decoding="async"
        className="aspect-[3/2] w-full rounded-2xl object-cover max-md:order-last md:col-span-7"
      />
      <div className="md:col-span-5">
        <h2 className={title}>Watch online</h2>
        <p className="mt-2 text-lg text-muted-foreground">Services are streamed live on our Facebook page.</p>
        <a className={`${softPill} mt-6 h-12 px-6`} href={church.facebookUrl} target="_blank" rel="noreferrer">
          Watch on Facebook
        </a>
      </div>
    </section>
  </>
);

export default JoinUs;
