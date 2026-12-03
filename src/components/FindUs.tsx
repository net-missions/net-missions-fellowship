import { church } from '@/content/church';
import { darkPill, column, rule } from '@/lib/pill';

const FindUs = () => (
  <section className={column}>
    <div className={rule}>
      <div className="mb-5 flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-3xl font-semibold tracking-[-0.025em]">Find us</h2>
          <p className="text-muted-foreground">{church.address}</p>
        </div>
        <a className={`${darkPill} h-10 shrink-0 px-5 text-sm`} href={church.directionsUrl} target="_blank" rel="noreferrer">
          Get directions
        </a>
      </div>
      <iframe title="Map to the church" src={church.mapEmbedUrl} loading="lazy" className="block h-64 w-full rounded-2xl border-0" />
    </div>
  </section>
);

export default FindUs;
