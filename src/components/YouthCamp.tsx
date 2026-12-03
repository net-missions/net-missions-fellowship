import { church } from '@/content/church';
import { darkPill, column, rule } from '@/lib/pill';

const YouthCamp = () => {
  const camp = church.youthCamp;
  if (Date.now() > Date.parse(camp.endsAt)) return null;

  return (
    <section id="camp" className={`${column} scroll-mt-24`}>
      <div className={`${rule} grid grid-cols-[6.5rem_1fr] items-center gap-4 sm:grid-cols-[11rem_1fr] sm:gap-8`}>
        {/* The poster is small here; clicking it opens it full size. */}
        <a href={camp.poster} target="_blank" rel="noreferrer">
          <img src={camp.poster} alt={`${camp.name} poster: ${camp.title}, ${camp.dates}`} width={1080} height={1350} loading="lazy" className="h-auto w-full rounded-xl" />
        </a>
        <div>
          <p className="text-sm font-medium text-primary">{camp.name}</p>
          <h2 className="text-3xl font-semibold tracking-[-0.025em]">{camp.title}</h2>
          <p className="mt-2 font-medium">{camp.dates}</p>
          <p className="text-sm text-muted-foreground">{camp.audience}</p>
          <a className={`${darkPill} mt-4 h-10 px-5 text-sm`} href={church.youthFacebookUrl} target="_blank" rel="noreferrer">
            Ask about the camp
          </a>
        </div>
      </div>
    </section>
  );
};

export default YouthCamp;
