import { Link } from 'react-router-dom';
import CoverPhoto from '@/components/CoverPhoto';
import { youthTogether } from '@/content/photos';
import { column, title, whitePill } from '@/lib/pill';

// Net Youth on the home page: words on the deep blue, which runs into a photo of some of them.
const YouthInvite = () => (
  <section className={`${column} pb-20 md:pb-28`}>
    <div className="grid overflow-hidden rounded-2xl bg-deep text-white md:grid-cols-[2fr_3fr]">
      <div className="relative order-first aspect-[4/3] md:order-last md:aspect-auto md:min-h-[26rem]">
        <CoverPhoto photo={youthTogether[0]} />
        <div className="absolute inset-0 bg-[linear-gradient(to_top,hsl(var(--deep)),transparent_30%)] md:bg-[linear-gradient(to_right,hsl(var(--deep)),transparent_30%)]" />
      </div>
      <div className="flex flex-col items-start justify-end p-6 pt-2 sm:p-8 sm:pt-2 md:p-10">
        <h2 className={title}>Net Youth</h2>
        <p className="mt-3 text-lg text-white/85">The youth ministry of our church.</p>
        <Link className={`${whitePill} mt-6 h-12 px-6`} to="/youth">
          About Net Youth
        </Link>
      </div>
    </div>
  </section>
);

export default YouthInvite;
