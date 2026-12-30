/* Все декорации по именам: level.d('fount', …) ставит DECO.fount. */
import { CITY_DECO } from '@/game/sprites/cityDeco';
import { TOWN_DECO } from '@/game/sprites/town';
import type { Sprite } from '@/game/types';

export const DECO: Record<string, Sprite> = { ...CITY_DECO, ...TOWN_DECO };
