// The people in the boats. Each has their own clothes, hair, hat and colour of boat.
import { SHIRT, SHIRT_SHADE, TROUSERS, TROUSERS_SHADE } from '@/lib/ink';

export type Look = {
  shirt: string;
  shirtShade: string;
  legs: string;
  legsShade: string;
  wears: 'trousers' | 'shorts' | 'skirt';
  hair: 'short' | 'long' | 'ponytail' | 'bun';
  hairColor: string;
  hat: 'salakot' | 'cap' | 'sun' | 'none';
  // The cap, or the band of the sun hat.
  hatColor?: string;
  longSleeves?: boolean;
  beard?: boolean;
  // Someone small sitting behind.
  child?: boolean;
  // The line along the hull.
  stripe: string;
};

// Dark enough to read as black hair, light enough to show the ink line around it.
export const BLACK_HAIR = '#33211b';

export const FISHERMAN: Look = {
  shirt: SHIRT, shirtShade: SHIRT_SHADE, legs: TROUSERS, legsShade: TROUSERS_SHADE,
  wears: 'trousers', hair: 'short', hairColor: BLACK_HAIR, hat: 'salakot', stripe: '#c41212',
};

const YOUNG_WOMAN: Look = {
  shirt: '#e3a526', shirtShade: '#c0861a', legs: '#2c6e73', legsShade: '#21575c',
  wears: 'skirt', hair: 'long', hairColor: BLACK_HAIR, hat: 'none', stripe: '#1f8a8a',
};
const TEENAGE_BOY: Look = {
  shirt: '#f3eee0', shirtShade: '#d3ccb8', legs: '#46566b', legsShade: '#354254',
  wears: 'shorts', hair: 'short', hairColor: BLACK_HAIR, hat: 'cap', hatColor: '#1f5fa8', stripe: '#1f5fa8',
};
const TEENAGE_GIRL: Look = {
  shirt: '#d8607c', shirtShade: '#b84862', legs: '#5f74ab', legsShade: '#4c5f92',
  wears: 'trousers', hair: 'ponytail', hairColor: '#4a2c1f', hat: 'none', stripe: '#e3a526',
};
const MOTHER: Look = {
  shirt: '#4f8f62', shirtShade: '#3c744d', legs: '#cf8d4c', legsShade: '#b07337',
  wears: 'skirt', hair: 'bun', hairColor: BLACK_HAIR, hat: 'sun', hatColor: '#c41212', child: true, stripe: '#4f8f62',
};
const OLDER_MAN: Look = {
  shirt: '#7488b8', shirtShade: '#5d709d', legs: '#bba67a', legsShade: '#9f8b60',
  wears: 'trousers', hair: 'short', hairColor: '#dcdcd6', hat: 'sun', hatColor: '#33414f', longSleeves: true, beard: true, stripe: '#d2691e',
};

export const PEOPLE: Look[] = [YOUNG_WOMAN, TEENAGE_BOY, MOTHER, OLDER_MAN, TEENAGE_GIRL, FISHERMAN];
