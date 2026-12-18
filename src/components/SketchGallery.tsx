import type { Gallery, Photo } from '@/content/photos';
import { useScrollFade } from '@/hooks/use-scroll-fade';

// A photo that starts as a white line drawing on the church's red and turns into
// the real photo as it reaches the middle of the screen. Photos without a drawing just show.
const SketchPhoto = ({ photo }: { photo: Photo }) => {
  const className = 'absolute inset-0 h-full w-full object-cover';
  return (
    <>
      {photo.sketch && (
        <img
          src={photo.sketch}
          alt=""
          loading="lazy"
          decoding="async"
          style={{ objectPosition: photo.position }}
          className={className}
        />
      )}
      <img
        src={photo.src}
        alt={photo.alt}
        loading="lazy"
        decoding="async"
        data-fade={photo.sketch ? '' : undefined}
        style={{ objectPosition: photo.position }}
        className={className}
      />
    </>
  );
};

// A screen-wide photo with the title over it, then one even row of photos below.
// A last row that is not full sits in the middle.
const SketchGallery = ({ title, gallery }: { title: string; gallery: Gallery }) => {
  const ref = useScrollFade<HTMLElement>();
  const { banner, photos } = gallery;

  return (
    <section ref={ref} className="py-12">
      <div className="bg-hero relative h-[min(70svh,70vw)] overflow-hidden">
        <SketchPhoto photo={banner} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-transparent" />
        <h2 className="absolute inset-x-0 top-[14%] px-4 text-center text-4xl font-semibold tracking-[-0.04em] text-white sm:text-7xl">
          {title}
        </h2>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap justify-center gap-4 px-4 pt-4 md:gap-6 md:pt-6">
        {photos.map((photo) => (
          <div
            key={photo.src}
            className="bg-hero relative aspect-[4/3] w-full overflow-hidden rounded-3xl md:w-[calc((100%-3rem)/3)]"
          >
            <SketchPhoto photo={photo} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default SketchGallery;
