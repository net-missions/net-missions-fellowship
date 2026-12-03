import type { ReactNode } from 'react';

const PageIntro = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="px-4 pb-4 pt-28 text-center md:pt-32">
    <h1 className="text-4xl font-semibold tracking-[-0.035em] md:text-6xl">{title}</h1>
    <div className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground [text-wrap:balance]">{children}</div>
  </div>
);

export default PageIntro;
