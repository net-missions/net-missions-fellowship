import { church } from '@/content/church';
import { darkPill, column, rule } from '@/lib/pill';

const WatchOnline = () => (
  <section className={column}>
    <div className={`${rule} flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center`}>
      <div>
        <h2 className="text-3xl font-semibold tracking-[-0.025em]">Watch online</h2>
        <p className="mt-1 text-muted-foreground">Services are streamed live on our Facebook page.</p>
      </div>
      <a className={`${darkPill} h-10 shrink-0 px-5 text-sm`} href={church.facebookUrl} target="_blank" rel="noreferrer">
        Watch on Facebook
      </a>
    </div>
  </section>
);

export default WatchOnline;
