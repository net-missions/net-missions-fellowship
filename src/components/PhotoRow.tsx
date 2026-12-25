type RowPhoto = { name: string; width: number; height: number; alt: string };

// Photos of the church family, in two rows that run off the side of the screen. LifeTogether slides them as the page
// scrolls, and visitors can also swipe a row themselves.
// Photos shown elsewhere on the home page are left out, so nothing appears twice.
const ROWS: RowPhoto[][] = [
  [
    { name: 'playful-poses', width: 800, height: 600, alt: 'Friends striking playful poses on the beach at a family day' },
    { name: 'dancers', width: 576, height: 720, alt: 'Dancers in red skirts leading worship' },
    { name: 'shared-meal', width: 900, height: 600, alt: 'Smiling members gathered behind a roast pig' },
    { name: 'singing-together', width: 800, height: 600, alt: 'Church members singing with the band, hands raised' },
    { name: 'thanksgiving-2025', width: 1080, height: 720, alt: 'The whole church posing together at a thanksgiving service' },
    { name: 'family-day-prizes', width: 800, height: 600, alt: 'Two couples holding their prizes at a family day' },
    { name: 'youth', width: 576, height: 720, alt: 'Young people singing and clapping' },
  ],
  [
    { name: 'fish-port', width: 800, height: 600, alt: 'Church members smiling at the fish port in General Santos' },
    { name: 'embrace', width: 800, height: 600, alt: 'Two men embracing while others worship' },
    { name: 'guitar-outdoors', width: 800, height: 600, alt: 'A small group singing with a guitar on the church lot' },
    { name: 'mothers-day', width: 800, height: 600, alt: 'Mothers of the church with their gifts at a family day' },
    { name: 'worship', width: 960, height: 720, alt: 'Church members worshipping with raised hands' },
    { name: 'gensan-church', width: 800, height: 600, alt: 'The congregation of the church in General Santos' },
    { name: 'women-prizes', width: 800, height: 600, alt: 'Women of the church standing together in front of the cross' },
  ],
];
const srcOf = (name: string) => `/photos/hero/${name}.jpg`;
export const PHOTOS = ROWS.flat().map((photo) => ({ ...photo, src: srcOf(photo.name) }));

const PhotoRow = () => (
  <div className="grid gap-3 pt-3 md:gap-4 md:pt-4">
    {ROWS.map((row, i) => (
      <div
        key={row[0].name}
        role="group"
        aria-label={`Photos of church life, row ${i + 1} of ${ROWS.length}`}
        tabIndex={0}
        className="overflow-x-auto overscroll-x-contain [scrollbar-width:none] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground [&::-webkit-scrollbar]:hidden"
      >
        <div className="flex w-max gap-3 px-3 md:gap-4 md:px-4">
          {row.map(({ name, alt, width, height }) => (
            <img
              key={name}
              src={srcOf(name)}
              alt={alt}
              width={width}
              height={height}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-[max(clamp(8rem,21svh,13.5rem),11.5vw)] w-auto max-w-none rounded-2xl bg-secondary"
            />
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default PhotoRow;
