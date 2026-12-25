import type { ReactNode } from 'react';
import CoverPhoto from '@/components/CoverPhoto';
import type { Photo } from '@/content/photos';
import { column } from '@/lib/pill';

// The opening of a page: its name in white over a photo of the church, under the deep blue of the home page.
// On phones the photo starts below the words, so faces stay clear; on wider screens the words are beside the people.
const PageIntro = ({ title, photo, children }: { title: string; photo: Photo; children: ReactNode }) => (
  <div className={`${column} pt-20 md:pt-24`}>
    <div className="relative isolate flex h-[32rem] flex-col overflow-hidden rounded-2xl bg-deep p-6 pt-9 text-white sm:p-8 sm:pt-10 md:h-[clamp(24rem,66svh,33rem)] md:justify-end md:p-10">
      <div className="absolute inset-x-0 bottom-0 top-[34%] -z-10 md:top-0">
        <CoverPhoto photo={photo} first />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,hsl(var(--deep)),transparent_42%)] md:bg-[linear-gradient(to_right,rgb(18_50_70/0.94),rgb(18_50_70/0.76)_34%,rgb(18_50_70/0.05)_66%)]" />
      </div>
      <h1 className="text-5xl font-semibold leading-none tracking-[-0.035em] md:text-7xl">{title}</h1>
      <div className="mt-4 max-w-md text-lg md:mt-5 md:text-xl">{children}</div>
    </div>
  </div>
);

export default PageIntro;
