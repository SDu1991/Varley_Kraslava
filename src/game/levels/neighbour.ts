import { TILE } from '@/game/core/canvas';
import { boss, game } from '@/game/engine/state';
import { createLevel } from '@/game/levels/builder';

export function levelNeighbour() {
  const L = createLevel(22, 'boss');
  L.name = 'Сосед у щитка';
  L.door = 'КУХНЯ';
  L.food = [];
  L.boss = true;
  L.ground(0, 21);
  L.ground(0, 0, 0, 'B');
  L.ground(21, 21, 0, 'B');
  L.plat(4, 6, 3);
  L.plat(15, 6, 3);
  L.e('Z', 14, 7);
  L.e('A', 5, 5, { re: 1 });
  L.start = [3, 8];
  L.d('isign', 16.2, 9);
  L.facts = [
    {
      x: 16.7 * TILE,
      when: () => boss && boss.st === 'dead' && !game.dialog,
      t: 'Город с 1923 года',
      l: ['Права города Краслава получила', 'в 1923 году.'],
      q: ['Сто лет городу, а сосед', 'всё сверлит.'],
    },
  ];
  return L;
}
