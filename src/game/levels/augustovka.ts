import { GROUND_ROW, TILE } from '@/game/core/canvas';
import { createLevel } from '@/game/levels/builder';

export function levelAugustovka() {
  const L = createLevel(112, 'augu');
  L.name = 'Августовка';
  L.food = ['cuc', 'potato', 'mushroom'];
  L.door = 'В ПАРК';
  const housesFront: [number, string][] = [
    [10, 'ph1'],
    [17, 'ph2'],
    [29, 'ph3'],
    [36, 'ph4'],
    [47, 'ph5'],
    [61, 'ph1'],
    [71.8, 'ph3'],
    [88, 'ph2'],
    [95, 'ph4'],
  ];
  L.ground(0, 41);
  L.sign(1, 9, ['ДОБРО ПОЖАЛОВАТЬ', 'В КРАСЛАВУ!'], 1);
  L.coins(10, 7, 3);
  L.jar(12, 5, 'C');
  L.d('pfence', 14, 9);
  L.plat(20, 7, 3);
  L.e('F', 21, 6, { f: 0 });
  L.coins(20, 6, 1);
  L.d('tree', 26, 9);
  L.jar(30, 5, 'H');
  L.e('r', 35, 8);
  L.coins(28, 7, 3);
  L.deco.unshift(...housesFront.map(([x, k]) => ({ k, x, y: GROUND_ROW })));
  L.deco.push({ k: 'astone', x: 10.2, y: GROUND_ROW });
  L.facts = [
    {
      x: 10.2 * TILE + 21,
      t: 'Камень Августа, 1729',
      l: ['Тут король Август II', 'обедал после охоты.'],
      q: ['Король, а накрыл на камне.', 'Наш человек!'],
    },
    {
      x: 68.8 * TILE,
      r: 30,
      d: 150,
      t: 'Гора Любви. Карницкий',
      l: [
        '1838 год. Офицер Карницкий и Эмилия,',
        'дочь графа Плятера, полюбили друг друга.',
        'Граф был против, и всё кончилось бедой.',
        'Надпись: «Не судите — не судимы будете».',
      ],
      q: ['Эх, из-за какой-то бабы', 'угробил себя...'],
    },
  ];
  L.d('isign', 68.3, 9);
  L.ground(42, 111);
  L.coins(39, 6, 4);
  L.d('bench', 45, 9);
  L.e('F', 52, 8, { f: 1 });
  L.e('K', 55, 8);
  L.d('pfence', 58, 9);
  L.jar(60, 5, 'P');
  L.coins(63, 7, 5);
  L.e('p', 66, 3);
  L.d('tree', 42.5, 9);
  L.e('r', 73, 8);
  L.spring(77);
  L.jar(84, 5, 'C');
  L.coins(82, 7, 3);
  L.plat(87, 7, 3);
  L.e('F', 88, 6, { f: 2 });
  L.d('flowers', 92, 9);
  L.coins(95, 7, 4);
  L.d('pfence', 99, 9);
  L.e('H', 103, 8);
  L.e('E', 106, 8);
  return L;
}
