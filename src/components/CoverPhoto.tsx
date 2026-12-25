import type { Photo } from '@/content/photos';

// A photo that fills its box. `first` is for one at the top of a page, which should not wait.
const CoverPhoto = ({ photo: { src, alt, position }, first }: { photo: Photo; first?: boolean }) => (
  <img
    src={src}
    alt={alt}
    loading={first ? 'eager' : 'lazy'}
    decoding="async"
    style={{ objectPosition: position }}
    className="absolute inset-0 h-full w-full object-cover"
  />
);

export default CoverPhoto;
