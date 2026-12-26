import type { ReactNode } from 'react';
import type { Photo } from '@/content/photos';
import CoverPhoto from '@/components/CoverPhoto';

// A screen-wide photo with a heading over its top edge. `low` leaves room for more photos on the same screen.
const PhotoBanner = ({ photo, low, children }: { photo: Photo; low?: boolean; children: ReactNode }) => (
  <div className={`bg-deep relative overflow-hidden ${low ? 'h-[min(44svh,75vw)] min-h-64 shrink-0 grow' : 'h-[min(70svh,75vw)] min-h-80'}`}>
    <CoverPhoto photo={photo} />
    {/* `low` starts solid, as it carries on from the water above it. */}
    <div className={`absolute inset-0 ${low ? 'bg-[linear-gradient(to_bottom,rgb(18_50_70),rgb(18_50_70/0.8)_14%,rgb(18_50_70/0.5)_28%,rgb(18_50_70/0)_52%)]' : 'bg-[linear-gradient(to_bottom,rgb(18_50_70/0.88),rgb(18_50_70/0.5)_26%,rgb(18_50_70/0)_52%)]'}`} />
    <div className={`absolute inset-x-0 top-0 text-white ${low ? 'pt-8 md:pt-12' : 'pt-14 md:pt-20'}`}>{children}</div>
  </div>
);

export default PhotoBanner;
