type RowPhoto = { name: string; width: number; height: number; alt: string };

// Photos of the church family, in two rows that run off the side of the screen. LifeTogether slides them as the page
// scrolls, and visitors can also swipe a row themselves.
// Photos shown elsewhere on the home page are left out, so nothing appears twice.
const ROWS: RowPhoto[][] = [
  [
    { name: 'playful-poses', width: 800, height: 600, alt: 'Friends striking playful poses on the beach at a family day' },
    { name: 'women-peace-signs', width: 800, height: 600, alt: 'Young women of the church smiling and making peace signs' },
    { name: 'dancers', width: 576, height: 720, alt: 'Dancers in red skirts leading worship' },
    { name: 'shared-meal', width: 900, height: 600, alt: 'Smiling members gathered behind a roast pig' },
    { name: 'anniversary-award', width: 900, height: 600, alt: 'Three men smiling at a presentation during a church anniversary' },
    { name: 'singing-together', width: 800, height: 600, alt: 'Church members singing with the band, hands raised' },
    { name: 'called-couple', width: 540, height: 720, alt: 'A smiling couple in matching shirts' },
    { name: 'thanksgiving-2025', width: 1080, height: 720, alt: 'The whole church posing together at a thanksgiving service' },
    { name: 'family-day-gifts', width: 616, height: 720, alt: 'Friends smiling with their gifts at a family day' },
    { name: 'family-day-prizes', width: 800, height: 600, alt: 'Two couples holding their prizes at a family day' },
    { name: 'green-stage', width: 900, height: 600, alt: 'Church members standing together on a stage dressed in green' },
    { name: 'youth', width: 576, height: 720, alt: 'Young people singing and clapping' },
  ],
  [
    { name: 'fish-port', width: 800, height: 600, alt: 'Church members smiling at the fish port in General Santos' },
    { name: 'with-the-elders', width: 720, height: 540, alt: 'Two members with their arms around two elderly women' },
    { name: 'embrace', width: 800, height: 600, alt: 'Two men embracing while others worship' },
    { name: 'good-samaritan', width: 800, height: 600, alt: 'Members outside the Good Samaritan Net Mission Fellowship' },
    { name: 'guitar-outdoors', width: 800, height: 600, alt: 'A small group singing with a guitar on the church lot' },
    { name: 'friends-seated', width: 900, height: 596, alt: 'Young people seated close together at a celebration in 2012' },
    { name: 'mothers-day', width: 800, height: 600, alt: 'Mothers of the church with their gifts at a family day' },
    { name: 'worship', width: 960, height: 720, alt: 'Church members worshipping with raised hands' },
    { name: 'fathers-day', width: 800, height: 600, alt: 'Fathers of the church seated together on Father’s Day' },
    { name: 'gensan-church', width: 800, height: 600, alt: 'The congregation of the church in General Santos' },
    { name: 'clapping-together', width: 800, height: 600, alt: 'Church members standing and clapping during worship' },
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
              className="h-[max(clamp(8rem,21svh,13.5rem),11.5vw)] w-auto max-[480px]:h-[clamp(8rem,min(41svh-7.4rem,46vw),11.75rem)] max-w-none rounded-2xl bg-secondary"
            />
          ))}
        </div>
      </div>
    ))}
  </div>
);

export default PhotoRow;
