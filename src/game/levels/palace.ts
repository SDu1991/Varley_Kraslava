import { TILE } from '@/game/core/canvas';
import { createLevel } from '@/game/levels/builder';

export function levelPalace() {
  const L = createLevel(126, 'park');
  L.name = 'Дворец Плятеров';
  L.mus = 'dvorec';
  L.food = ['cake', 'grapes', 'cheese'];
  L.door = 'НА БАЛ';
  L.ground(0, 12);
  L.d('plamp', 3, 9);
  L.coins(4, 7, 3);
  L.jar(7, 5, 'C');
  L.e('r', 10, 8);
  L.ground(13, 15, 8);
  L.ground(16, 24);
  L.e('p', 18, 3);
  L.plat(19, 7, 2);
  L.e('F', 20, 6, { f: 0 });
  L.d('flowers', 21, 9);
  L.ground(28, 40);
  L.ground(33, 40, 7);
  L.coins(25, 6, 3);
  L.jar(35, 4, 'C');
  L.jar(37, 4, 'H');
  L.e('r', 38, 6);
  L.ground(41, 60);
  L.plat(46, 5, 3);
  L.e('q', 47, 4);
  L.e('r', 50, 8);
  L.t(53, 8, '^');
  L.t(54, 8, '^');
  L.coins(52, 6, 4);
  L.e('K', 58, 8);
  L.d('plamp', 56, 9);
  L.ground(61, 78);
  L.e('d', 70, 8);
  L.e('r', 75, 8);
  L.d('flowers', 64, 9);
  L.jar(66, 5, 'P');
  L.e('p', 72, 3);
  L.d('lion', 62, 9);
  L.d('isign', 65.4, 9);
  L.d('isign', 42.4, 9);
  L.facts = [
    {
      x: 42.9 * TILE,
      t: 'Школа во дворце',
      l: ['С 1923 по 1972 год здесь учились дети.', 'Фасад дворца обновили к 2016 году.'],
      q: ['Школа во дворце! А я', 'с уроков в гараж бегал.'],
    },
    {
      x: 65.9 * TILE,
      t: 'Дворец Плятеров, 1791',
      l: ['Внутри — росписи XVIII века.', 'Рядом были конюшня, ледник', 'и даже оранжерея.'],
      q: ['Оранжерея! Вот откуда', 'у графа виноград.'],
    },
  ];
  L.water(79, 82);
  L.mover(79, 9, 2, 'x', 2, 0.55);
  L.ground(83, 100);
  for (let y = 2; y <= 7; y++) for (let x = 86; x <= 90; x++) L.t(x, y, 'h');
  L.coins(86, 8, 5);
  L.e('r', 92, 8);
  L.lad(94, 4, 8);
  L.plat(95, 4, 4);
  L.jar(97, 1, 'P');
  L.e('F', 98, 3, { f: 1 });
  L.coins(95, 3, 2);
  L.ground(101, 125);
  L.e('q', 104, 7);
  L.jar(106, 5, 'C');
  L.plat(110, 7, 2);
  L.plat(113, 5, 2);
  L.e('F', 113, 4, { f: 2 });
  L.t(108, 8, '^');
  L.e('r', 116, 8);
  L.e('d', 118, 8);
  L.d('bench', 109, 9);
  L.d('fountain', 101, 9);
  L.e('E', 121, 8);
  return L;
}
