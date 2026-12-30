import { farAugu, midAugu } from '@/game/backgrounds/augustovka';
import {
  bossBg,
  farRiver,
  farYard,
  midRiver,
  midYard,
  setChurchSilhouette,
  sky,
  stairBg,
} from '@/game/backgrounds/basic';
import { hallBg } from '@/game/backgrounds/hall';
import { PALACE, farPark, midPark } from '@/game/backgrounds/park';
import { CATHOLIC_CHURCH, churchSilhouette, farStreet, midStreet } from '@/game/backgrounds/street';

export const BACKGROUNDS = {
  augu: { sky: sky('augu'), far: farAugu(), mid: midAugu() },
  park: { sky: sky('park'), far: farPark(), mid: midPark() },
  street: { sky: sky('street'), far: farStreet(), mid: midStreet() },
  yard: { sky: sky('yard'), far: farYard(), mid: midYard() },
  river: { sky: sky('river'), far: farRiver(), mid: midRiver() },
  stair: { wall: stairBg() },
  boss: { wall: bossBg() },
  hall: { wall: hallBg() },
};
export type OutdoorTheme = 'augu' | 'park' | 'street' | 'yard' | 'river';
export const OUTDOOR_THEMES: OutdoorTheme[] = ['augu', 'park', 'street', 'yard', 'river'];

/* Дворец и костёл — картинки: когда загрузятся, фоны с ними рисуем заново. */
PALACE.addEventListener('load', () => {
  BACKGROUNDS.park.mid = midPark();
});
CATHOLIC_CHURCH.addEventListener('load', () => {
  setChurchSilhouette(churchSilhouette());
  BACKGROUNDS.street.far = farStreet();
  BACKGROUNDS.yard.far = farYard();
});
