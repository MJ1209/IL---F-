/**
 * Skin persona quiz. Each answer adds points to one or more facials (by id,
 * matching the file names in src/content/facials). The highest total wins;
 * ties go to whichever facial the first answer pointed to.
 */
export type FacialId = 'collagen' | 'glow' | 'clarity' | 'balance';

export const questions: { q: string; a: { t: string; s: Partial<Record<FacialId, number>> }[] }[] = [
  {
    q: 'What does your skin do most days?',
    a: [
      { t: 'Looks dull, tired or dry', s: { glow: 3 } },
      { t: 'Breaks out or feels congested', s: { clarity: 3 } },
      { t: 'Reacts easily: redness, stinging, tightness', s: { balance: 3 } },
      { t: 'Feels uneven, or less firm than it used to', s: { collagen: 3 } },
    ],
  },
  {
    q: 'How does your skin take new products?',
    a: [
      { t: 'Without any fuss', s: { glow: 1, collagen: 1 } },
      { t: 'Usually fine, occasionally flares', s: { clarity: 1 } },
      { t: 'It often stings or turns red', s: { balance: 2 } },
    ],
  },
  {
    q: 'What would you love to leave with?',
    a: [
      { t: 'An all-over, healthy glow', s: { glow: 2 } },
      { t: 'Clearer, calmer breakouts', s: { clarity: 2 } },
      { t: 'A stronger, settled skin barrier', s: { balance: 2 } },
      { t: 'Visible change over time', s: { collagen: 2 } },
    ],
  },
  {
    q: 'What pace suits you?',
    a: [
      { t: 'Gentle and calming', s: { balance: 2, glow: 1 } },
      { t: 'A proper reset, results first', s: { clarity: 1, collagen: 2 } },
      { t: 'Mostly a moment to switch off', s: { glow: 2, balance: 1 } },
    ],
  },
];
