// When someone in a boat looks up at the visitor: 0 is turned to what they are doing, 1 to us.
// Everyone has their own `seed`, so they look up at uneven moments and never all together.
import { clamp, smooth } from '@/lib/ink';

const chance = (n: number) => {
  const s = Math.sin(n * 91.7 + 4.3) * 24634.6345;
  return s - Math.floor(s);
};
// How long a head takes to turn.
const TURN = 0.45;

export const glance = (time: number, seed: number) => {
  const own = seed * 97;
  const long = 8 + 4 * chance(own);
  const at = time / long + chance(own + 1);
  const n = Math.floor(at);
  const pick = (k: number) => chance(own + n * 7.3 + k);
  // Now and then they stay with their work.
  if (pick(2) > 0.75) return 0;
  const since = (at - n) * long - long * 0.25 * pick(3);
  return smooth(clamp(since / TURN)) * (1 - smooth(clamp((since - 2.6 - 2.2 * pick(4)) / TURN)));
};
