import { levelAugustovka } from '@/game/levels/augustovka';
import { levelCount } from '@/game/levels/count';
import { levelDaugava } from '@/game/levels/daugava';
import { levelNeighbour } from '@/game/levels/neighbour';
import { levelPalace } from '@/game/levels/palace';
import { levelPark } from '@/game/levels/park';
import { levelPetrovich } from '@/game/levels/petrovich';
import { levelStairwell } from '@/game/levels/stairwell';
import { levelStreets } from '@/game/levels/streets';
import { levelYard } from '@/game/levels/yard';

export const LEVELS = [
  levelAugustovka,
  levelPark,
  levelPalace,
  levelCount,
  levelStreets,
  levelPetrovich,
  levelDaugava,
  levelYard,
  levelStairwell,
  levelNeighbour,
];
export const LEVEL_NAMES = [
  'Августовка',
  'Парк',
  'Дворец',
  'Граф',
  'Улицы',
  'Петрович',
  'Даугава (Двина)',
  'Двор',
  'Подъезд',
  'Сосед',
  'Концерт и финал',
];
export const LEVEL_FOOD = LEVELS.map((f) => f().food);
