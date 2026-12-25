// Pill buttons: the church's red for the main action, soft grey for the second one.
export const pill =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2';
export const mainPill = `${pill} bg-primary text-white hover:bg-[hsl(0_83%_35%)]`;
export const softPill = `${pill} bg-foreground/[0.08] text-foreground hover:bg-foreground/[0.14]`;
// The second action over the deep blue.
export const whitePill = `${pill} bg-white text-foreground hover:bg-white/90`;
// Everything on the site lines up on this one column.
export const column = 'mx-auto w-full max-w-6xl px-5 md:px-8';
export const title = 'text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl';
export const textLink =
  'rounded-sm font-medium underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2';
