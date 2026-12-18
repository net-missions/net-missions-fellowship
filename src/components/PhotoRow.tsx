// A row of the church's photos standing along the foot of the home headline, tallest in the
// middle. The one under the cursor widens to show more of itself while the others make room.
// `grow` is each photo's share of the width, `focus` the part to keep when it is cropped.
// Smaller screens show three photos, and phones two.
// Photos shown further down the page are left out, so nothing appears twice.
export const PHOTOS = [
  { name: 'dancers', grow: 0.8, focus: '50%', size: 'hidden lg:block lg:h-[66%]' },
  { name: 'fathers', grow: 1.2, focus: '35%', size: 'hidden sm:block sm:h-[82%] lg:h-[83%]' },
  { name: 'thanksgiving-2025', grow: 1.75, focus: '50%', size: 'h-full' },
  { name: 'youth', grow: 0.95, focus: '60%', size: 'h-[82%] lg:h-[83%]' },
  { name: 'worship', grow: 1, focus: '30%', size: 'hidden lg:block lg:h-[66%]' },
].map((photo) => ({ ...photo, src: `/photos/hero/${photo.name}.jpg` }));

const PhotoRow = () => (
  <div
    aria-hidden
    className="mx-auto mt-10 flex w-full max-w-[96rem] h-[min(64vw,24rem)] items-end gap-2.5 px-5 pb-5 md:gap-4 md:px-[4vw] lg:mt-auto lg:h-[clamp(20rem,100svh-22.5rem,42vw)]"
  >
    {PHOTOS.map(({ src, grow, focus, size }) => (
      <div
        key={src}
        className={`min-w-0 basis-0 overflow-hidden rounded-2xl transition-[flex-grow] duration-700 ease-out hover:!grow-[2.4] motion-reduce:transition-none md:rounded-3xl ${size}`}
        style={{ flexGrow: grow }}
      >
        <img src={src} alt="" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: focus }} />
      </div>
    ))}
  </div>
);

export default PhotoRow;
