import { SFX, audioInit } from '@/game/core/audio';
import { save, store } from '@/game/core/save';
import { clearPressed, pressed } from '@/game/engine/input';
import { game } from '@/game/engine/state';
import type { SeasonIndex } from '@/game/types';

/* ---------- времена года ---------- */
export const SEASONS = [
  { n: 'Весна', c: '#f8a8c8', sky: ['#6a86c8', '#f4c8d8'] },
  { n: 'Лето', c: '#8ad04a', sky: ['#3a7ad0', '#a8dcf4'] },
  { n: 'Осень', c: '#f08a2a', sky: ['#6a5a8a', '#f0b070'] },
  { n: 'Зима', c: '#bfe4ff', sky: ['#5a7ab0', '#dcecf8'] },
];
/** Если сезон не выбран — тот, что сейчас за окном. */
function currentSeason(): SeasonIndex {
  const m = new Date().getMonth();
  return m < 2 || m === 11 ? 3 : m < 5 ? 0 : m < 8 ? 1 : 2;
}
export let season: SeasonIndex =
  store.season === 0 || store.season === 1 || store.season === 2 || store.season === 3 ? store.season : currentSeason();

export function setSeason(i: SeasonIndex) {
  season = i;
  store.season = i;
  save();
}
const turn = (by: number) => setSeason(((season + by) % 4) as SeasonIndex);
export function pickSeason(i = season) {
  audioInit();
  setSeason(i);
  SFX.item();
  game.mode = 'title';
  game.tick = 0;
  pressed.ok = 0;
}
export function stepSeason() {
  if (pressed.l || pressed.u) turn(3);
  if (pressed.r || pressed.d || pressed.a) turn(1);
  if (pressed.l || pressed.r || pressed.u || pressed.d || pressed.a) SFX.coin();
  if (pressed.ok && !pressed.u && game.tick > 20) pickSeason();
}
export function openSeason() {
  if (game.mode !== 'title') return;
  game.mode = 'season';
  game.tick = 0;
  clearPressed();
}
