import type { ReactNode } from 'react';
import { INK, SHIRT, SHIRT_SHADE, SKIN, STRAW } from '@/lib/ink';
import { BLACK_HAIR } from '@/lib/people';

const CHROME = '#dfe6e9';

// A passenger at a window, looking ahead. Like everyone on the site, they have no drawn face.
const Rider = ({ x, y = 0, shirt, hair, children }: { x: number; y?: number; shirt: string; hair: string; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-16 92C-16 78-8 73 0 73S16 78 16 92Z" fill={shirt} />
    <path d="M-4 66H5V76Q0 79-4 76Z" fill={SKIN} />
    <path d="M-8 55Q-8 48 0 48T9 57Q9 69-1 70-7 70-8 63L-10.5 60Z" fill={SKIN} />
    <path d={hair} fill={BLACK_HAIR} />
    {children}
  </g>
);

const SHORT = 'M-8 55C-9 47-3 44 2 45 10 46 11 54 9 62L5 60Q5 55 1 54Q-4 55-8 55Z';
const LONG = 'M-8 55C-9 46-3 43 2 44 12 45 12 56 13 74Q8 78 3 74 7 64 4 56 0 54-8 55Z';
const BUN = `${SHORT}M8 50a5 5 0 1 1 7 6 5 5 0 0 1-7-6Z`;

const Wheel = ({ x }: { x: number }) => (
  <g data-wheel={x}>
    <circle cx={x} cy={122} r={19} fill="#22292e" />
    <circle cx={x} cy={122} r={9.5} fill={CHROME} />
    {[0, 72, 144, 216, 288].map((turn) => (
      <circle key={turn} cx={x} cy={116.5} r={1.5} fill={INK} stroke="none" transform={`rotate(${turn} ${x} 122)`} />
    ))}
  </g>
);

// The jeepney of the 3D map, drawn in the ink line of the opening scene, with the people of the boats on board.
const Jeepney = () => (
  <svg viewBox="0 0 344 142" className="block h-auto w-full overflow-visible" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" strokeLinecap="round">
    <g data-body>
      <path d="M100 38H326V80H92Z" fill="#2d4c5e" />
      <Rider x={128} shirt={SHIRT} hair={SHORT}>
        <path d="M-19 54Q-2 40 1 39 5 40 20 54 0 59-19 54Z" fill={STRAW} />
      </Rider>
      <Rider x={182} shirt="#e3a526" hair={LONG} />
      <Rider x={234} shirt="#4f8f62" hair={BUN} />
      <Rider x={256} y={13} shirt="#f3eee0" hair={SHORT} />
      <Rider x={301} shirt="#7488b8" hair={SHORT}>
        <path d="M-15 54Q-9 52-8 51C-8 42 9 41 10 52Z" fill="#1f5fa8" />
      </Rider>
      <path d="M100 38 92 80M156 38V80M210 38V80M275 38V80M326 38V80" stroke={INK} strokeWidth={7} />
      <path d="M100 38 92 80M156 38V80M210 38V80M275 38V80M326 38V80" stroke={CHROME} strokeWidth={3.2} />
      <path d="M100 12H124L121 27H98Z" fill="#f2b632" />
      <path d="M86 38Q84 27 94 26H328Q336 27 335 38Z" fill={SHIRT} />
      <path d="M90 78H330V122H90Z" fill={CHROME} />
      <path d="M90 85H330V110H90Z" fill={SHIRT} />
      <text x={170} y={102.5} textAnchor="middle" fill="#ffffff" stroke="none" fontSize={15} fontWeight={700} letterSpacing={1.2}>
        Net Missions
      </text>
      <path d="M330 113H341V119H330Z" fill={CHROME} />
      <path d="M92 78 44 83Q30 85 29 96V122H92Z" fill={SHIRT} />
      <path d="M58 90H82M58 96H82" fill="none" stroke={SHIRT_SHADE} strokeWidth={3} />
      <path d="M21 91H31V118H21Z" fill={CHROME} />
      <path d="M12 116H40V124H12Z" fill={CHROME} />
      <circle cx={34} cy={96} r={6.5} fill="#f2b632" />
      <path d="M42 122a25 25 0 0 1 50 0ZM246 122a25 25 0 0 1 50 0Z" fill={INK} />
    </g>
    <Wheel x={67} />
    <Wheel x={271} />
  </svg>
);

export default Jeepney;
