// Pill buttons: dark for the main action, soft grey for the second one.
export const pill =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';
export const darkPill = `${pill} bg-foreground text-white hover:bg-foreground/85`;
export const softPill = `${pill} bg-foreground/[0.07] text-foreground hover:bg-foreground/[0.11]`;
// Page sections sit straight on the background, separated by a thin line.
export const column = 'mx-auto max-w-3xl px-4';
export const rule = 'border-t border-border py-12';
