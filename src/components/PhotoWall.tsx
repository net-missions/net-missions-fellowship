// The hero background: columns of the church's own photos, tilted and drifting slowly,
// with a soft wash in the middle so the title stays easy to read. Small photos stay sharp.
const PHOTOS = ['group', 'camp-1', 'worship', 'camp-3', 'camp-7', 'camp-2', 'camp-5', 'camp-4', 'camp-6'].map(
  (name) => `/photos/loader/${name}.jpg`,
);
const COLUMNS = 6;
// Enough photos that one pass of a column is always taller than the screen, so no gaps show.
const PER_COLUMN = 11;

const PhotoWall = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
    <div className="absolute -inset-x-[12%] -inset-y-[20%] flex -rotate-[8deg] justify-center gap-3 md:gap-4">
      {Array.from({ length: COLUMNS }, (_, column) => {
        const photos = Array.from({ length: PER_COLUMN }, (_, i) => PHOTOS[(column * 4 + i) % PHOTOS.length]);
        return (
          // On a phone only the first three columns show.
          <div key={column} className={`min-w-0 flex-1 ${column > 2 ? 'hidden md:block' : ''}`}>
            {/* The list is there twice, so moving it by half loops without a jump. */}
            <div
              className={column % 2 ? 'wall-down' : 'wall-up'}
              style={{ animationDuration: `${130 + (column % 3) * 30}s` }}
            >
              {[...photos, ...photos].map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  decoding="async"
                  className="mb-3 aspect-[4/3] w-full rounded-2xl object-cover md:mb-4"
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
    <div className="wall-wash absolute inset-0" />
  </div>
);

export default PhotoWall;
