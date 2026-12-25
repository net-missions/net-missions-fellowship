import { STRAW } from '@/lib/ink';

// A stroke of straw colour, stretched behind a word to mark it.
const Brush = () => (
  <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
    <path
      fill={STRAW}
      d="M1.5 13C14 6 34 9 52 6S86 3 98 7L96.6 19 99.4 24 97 38 99.8 47 97.4 63 99 71 96.4 90C80 95 62 91 44 95S13 98 2.4 93L3.6 80 0.6 72 2.6 55 0.4 44 2.8 29Z"
    />
  </svg>
);

export default Brush;
