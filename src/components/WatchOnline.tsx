import { church } from '@/content/church';
import { darkPill, column, rule } from '@/lib/pill';

const embedUrl = `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(church.facebookUrl)}&tabs=timeline&width=320&height=300&adapt_container_width=true`;

const WatchOnline = () => (
  <section className={column}>
    <div className={`${rule} grid items-center gap-6 sm:grid-cols-2`}>
      <div>
        <h2 className="text-3xl font-semibold tracking-[-0.025em]">Watch online</h2>
        <p className="mt-2 text-muted-foreground">
          Our services are streamed live on our Facebook page, where you can also watch past ones.
        </p>
        <a className={`${darkPill} mt-4 h-10 px-5 text-sm`} href={church.facebookUrl} target="_blank" rel="noreferrer">
          Watch on Facebook
        </a>
      </div>
      <iframe
        title={`${church.name} on Facebook`}
        src={embedUrl}
        loading="lazy"
        className="h-[300px] w-full max-w-[320px] justify-self-center rounded-xl border-0 sm:justify-self-end"
        allow="encrypted-media"
      />
    </div>
  </section>
);

export default WatchOnline;
