import SeaCanvas from '@/components/SeaCanvas';
import { drawTogether } from '@/lib/fleet';
import { mix } from '@/lib/ink';
import { fillSea, swellAt, type Sea } from '@/lib/sea-strip';

// Back to the water on the way into "Life together": people who fished in boats of their own now share one, and
// drift in as the visitor scrolls. The water runs on into the top of the photo below.
const draw = (ctx: CanvasRenderingContext2D, sea: Sea) => {
  const { width, height, time, passed } = sea;
  const wide = width >= 768;
  const level = height - (wide ? 60 : 44);
  const size = wide ? 7 : 4.5;
  const length = width >= 1024 ? 340 : wide ? 290 : 215;

  ctx.fillStyle = '#7fa6bc';
  fillSea(ctx, sea, height, level - size * 1.1, size, 2.1);

  const way = 1 - (1 - Math.min(1, passed / 0.75)) ** 2;
  const x = mix(width + length * 0.3, wide ? width * 0.68 : width * 0.55, way);
  const [bow, stern] = [x - length * 0.32, x + length * 0.32].map((at) => swellAt(at, time, size));
  ctx.save();
  ctx.translate(x, level + (bow + stern) / 2);
  ctx.rotate(Math.atan2(stern - bow, length * 0.64) * 0.8);
  drawTogether(ctx, length, time);
  ctx.restore();

  // The nearer water laps over the hull, then hides what is below it.
  ctx.fillStyle = 'rgb(75 127 158 / 0.55)';
  fillSea(ctx, sea, height, level + 1, size);
  ctx.fillStyle = 'rgb(18 50 70)';
  fillSea(ctx, sea, height, level + (wide ? 16 : 11), size, 0.7);
};

// On desktop it reaches up beside the photo of the section above, into the empty space at its right.
const SeaCrossing = () => <SeaCanvas draw={draw} className="relative h-48 md:h-64 lg:-mt-20 lg:h-72" />;

export default SeaCrossing;
