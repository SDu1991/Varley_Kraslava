import { SFX } from '@/game/core/audio';
import { TILE } from '@/game/core/canvas';
import { translate } from '@/game/core/i18n';
import { PAL } from '@/game/core/palette';
import { save, store } from '@/game/core/save';
import { popup } from '@/game/engine/effects';
import { think } from '@/game/engine/facts';
import { season } from '@/game/engine/season';
import { game, level, levelStart, player } from '@/game/engine/state';

export const FESTIVALS = [
  { l: 6, x: 13, n: 'Ледоход', h: 'Ищи весной на Даугаве.', q: ['Ледоход на Двине!', 'Плывите, ледышки, в Ригу.'] },
  {
    l: 6,
    x: 92.6,
    n: 'Лиго',
    h: 'Ищи летом на Даугаве.',
    q: ['Лиго! Костёр, сыр и пиво.', 'А папоротник сам найдётся.'],
  },
  {
    l: 4,
    x: 117.6,
    n: 'Ярмарка',
    h: 'Ищи осенью на улицах Краславы.',
    q: ['Ярмарка! Мёд, тыквы,', 'яблоки… А струны где?'],
  },
  {
    l: 4,
    x: 74,
    n: 'Новый год',
    h: 'Ищи зимой на улицах Краславы.',
    q: ['С Новым годом, Краслава!', 'Ёлка есть, шпроты есть.'],
  },
];
/* зимой у фонтана ёлка: щит с гербом и табличка отходят правее */
export function festPlace() {
  if (game.levelIndex !== 4 || season !== 3) return;
  for (const q of level.deco) if (q.x > 73 && q.x < 78) q.x += 3.2;
  for (const q of level.facts ?? []) if (q.x > 73 * TILE && q.x < 78 * TILE) q.x += 3.2 * TILE;
}
export function updateFestival() {
  const f = FESTIVALS[season];
  if (!f || game.levelIndex !== f.l || level.fest || player.dead || Math.abs(player.x + player.w / 2 - f.x * TILE) > 22)
    return;
  level.fest = 1;
  think(f.q, 10);
  if (!store.fe[season]) {
    store.fe[season] = 1;
    store.purse += 5;
    if (levelStart) levelStart.purse += 5;
    save();
    SFX.item();
    popup(player.x - 30, player.y - 30, translate('Праздник! +5 шпрот'), PAL.y);
  }
}
