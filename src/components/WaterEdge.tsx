import SeaCanvas from '@/components/SeaCanvas';
import { fillSea, type Sea } from '@/lib/sea-strip';

// The page above ends in moving water where a screen-wide photo begins, instead of a hard line.
const draw = (ctx: CanvasRenderingContext2D, sea: Sea) => {
  const size = sea.width >= 768 ? 7 : 4.5;
  ctx.fillStyle = 'rgb(75 127 158 / 0.6)';
  fillSea(ctx, sea, -1, sea.height * 0.66, size, 2.1);
  ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
  fillSea(ctx, sea, -1, sea.height * 0.36, size);
};

const WaterEdge = () => <SeaCanvas draw={draw} className="absolute inset-x-0 -top-px h-10 md:h-14" />;

export default WaterEdge;
