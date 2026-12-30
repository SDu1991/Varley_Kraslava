import { noteFrequency } from '@/game/core/songs';
import type { GigNote } from '@/game/types';

const GIG_PART_A =
  'A4 . . . C5 . . . D5 . . . C5 . . . A4 . . . G4 . . . A4 . . . . . . . A4 . C5 . D5 . . . E5 . D5 . C5 . . . A4 . G4 . B4 . . . A4 . . . . . . .';
const GIG_PART_B =
  'E5 . E5 D5 C5 . A4 . F5 . E5 . C5 . . . G5 . E5 D5 C5 . D5 . B4 . D5 . G4 . . . E5 . E5 D5 C5 . A4 . F5 . A5 . G5 . F5 . E5 . D5 . C5 . B4 . A4 . . . . . . .';
const GIG_PART_C =
  'A4 C5 D5 E5 . E5 . . G5 E5 D5 C5 . A4 . . A4 C5 D5 E5 . G5 . . A5 G5 E5 D5 E5 . . . F5 . F5 E5 D5 . C5 . G5 . G5 F5 E5 . D5 . E5 D5 C5 B4 C5 B4 A4 G4 A4 . A4 . A5 . . .';
export const GIG_LEAD = [GIG_PART_A, GIG_PART_B, GIG_PART_C, GIG_PART_B].join(' ').split(' ');
export const GIG_ROOTS = [
  'A2 D2 C3 A2 A2 C3 G2 A2',
  'A2 F2 C3 G2 A2 F2 E2 A2',
  'A2 C3 A2 A2 D2 C3 E2 A2',
  'A2 F2 C3 G2 A2 F2 E2 A2',
]
  .join(' ')
  .split(' ');
export const GIG_STEP = 3600 / 132 / 2;
/* что играть руками: сильные доли и смена струны, остальное гитара доигрывает сама */
export const GIG_NOTES = (() => {
  const o: GigNote[] = [];
  let pl = -1,
    pi = -9;
  GIG_LEAD.forEach((n, i) => {
    if (n === '.') return;
    const f = noteFrequency(n),
      l = f < 500 ? 0 : f < 650 ? 1 : 2,
      h = i % 2 === 0 || (l !== pl && i - pi > 1);
    if (h) {
      pl = l;
      pi = i;
    }
    o.push({ i, n, l, h });
  });
  return o;
})();
export const GIG_TOTAL = GIG_NOTES.filter((n) => n.h).length;
