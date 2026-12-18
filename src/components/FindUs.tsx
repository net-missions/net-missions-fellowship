import { church } from '@/content/church';
import { column, rule } from '@/lib/pill';

const FindUs = () => (
  <section className={column}>
    <div className={rule}>
      <h2 className="text-3xl font-semibold tracking-[-0.025em]">Find us</h2>
      <p className="mb-5 mt-1 text-muted-foreground">{church.address}</p>
      <iframe title="Map to the church" src={church.mapEmbedUrl} loading="lazy" className="block h-64 w-full rounded-2xl border-0" />
    </div>
  </section>
);

export default FindUs;
