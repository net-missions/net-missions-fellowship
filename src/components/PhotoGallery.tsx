import type { Gallery } from '@/content/photos';
import PhotoBanner from '@/components/PhotoBanner';
import CoverPhoto from '@/components/CoverPhoto';
import { column, title as titleClass } from '@/lib/pill';

// A photo banner with the title over it, then rows of photos below. The first two are
// larger, so five photos fill both rows.
const PhotoGallery = ({ title, gallery }: { title: string; gallery: Gallery }) => {
  const { banner, photos } = gallery;

  return (
    <section className="pb-20 md:pb-28">
      <PhotoBanner photo={banner}>
        <h2 className={`${column} ${titleClass}`}>{title}</h2>
      </PhotoBanner>
      <div className={`${column} grid gap-4 pt-4 md:grid-cols-6 md:gap-5 md:pt-5`}>
        {photos.map((photo, i) => (
          <div
            key={photo.src}
            className={`bg-secondary relative aspect-[4/3] overflow-hidden rounded-2xl ${i < 2 ? 'md:col-span-3' : 'md:col-span-2'}`}
          >
            <CoverPhoto photo={photo} />
          </div>
        ))}
      </div>
    </section>
  );
};

export default PhotoGallery;
