import { TILE } from '@/game/core/canvas';
import { boss, game } from '@/game/engine/state';
import { createLevel } from '@/game/levels/builder';

export function levelCount() {
  const L = createLevel(22, 'hall');
  L.name = 'Бальный зал';
  L.door = 'В ГОРОД';
  L.food = [];
  L.boss = 'V';
  L.ground(0, 21);
  L.ground(0, 0, 0, 'B');
  L.ground(21, 21, 0, 'B');
  L.plat(3, 6, 3);
  L.plat(16, 6, 3);
  L.e('V', 14, 4);
  L.e('A', 4, 5, { re: 1 });
  L.start = [3, 8];
  L.d('isign', 16.2, 9);
  L.facts = [
    {
      x: 16.7 * TILE,
      when: () => boss && boss.st === 'dead' && !game.dialog,
      t: 'Архитектор Парокко',
      l: ['Когда строили дворец, камни', 'взрывали. От взрыва пострадал', 'и сам зодчий — Антонио Парокко.'],
      q: ['Опасная работа.', 'Почти как рок!'],
    },
  ];
  return L;
}
