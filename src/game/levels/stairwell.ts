import { GROUND_ROW, TILE } from '@/game/core/canvas';
import { createLevel } from '@/game/levels/builder';

export function levelStairwell() {
  const L = createLevel(134, 'stair');
  L.name = 'Подъезд, 5 этажей';
  L.door = 'КВ. 13';
  L.food = ['kilka', 'jam', 'jelly'];
  L.ground(0, 15);
  L.coins(5, 7, 3);
  L.e('r', 11, 8);
  L.d('isign', 4, 9);
  L.facts = [
    {
      x: 4.5 * TILE,
      t: 'Клад Плятеров',
      l: ['В 1984 году сокровища графов', 'нашли в Краславе случайно.', 'Теперь их хранит музей.'],
      q: ['А у нас в подвале', 'только картошка.'],
    },
  ];
  L.ground(16, 18, 8, 'B');
  L.ground(19, 21, 7, 'B');
  L.ground(22, 30, 6);
  L.e('g', 28, 5);
  L.coins(23, 4, 3);
  L.mover(31, 6, 2, 'x', 4);
  L.ground(37, 50, 6);
  L.e('r', 42, 5);
  L.e('r', 47, 5);
  L.jar(44, 2, 'P');
  L.plat(48, 4, 3);
  L.e('F', 49, 3, { f: 0 });
  L.ground(51, 64);
  L.e('K', 52, 8);
  for (let x = 54; x <= 58; x++) L.t(x, GROUND_ROW, 's');
  L.e('d', 62, 8);
  L.coins(54, 6, 5);
  L.ground(65, 67);
  L.mover(68, 8, 2, 'y', -4.5, 0.5);
  L.ground(70, 84, 4);
  L.e('r', 74, 3);
  L.e('g', 79, 3);
  L.e('F', 83, 3, { f: 1 });
  L.coins(71, 2, 3);
  L.ground(85, 100);
  L.lad(87, 1, 8);
  L.plat(88, 1, 6);
  L.coins(88, 0, 6);
  L.t(90, 8, '^');
  L.t(91, 8, '^');
  L.e('r', 95, 8);
  L.jar(93, 5, 'H');
  L.coins(89, 6, 4);
  L.mover(101, 8, 2, 'x', 5, 0.7);
  L.ground(108, 133);
  L.plat(112, 7, 2);
  L.plat(115, 5, 3);
  L.e('F', 116, 4, { f: 2 });
  L.e('g', 121, 8);
  L.e('d', 125, 8);
  L.e('E', 129, 8);
  L.tun(118, 120, 'B');
  L.jar(60, 5, 'P');
  L.t(13, 8, '^');
  L.t(14, 8, '^');
  L.coins(110, 8, 2);
  return L;
}
