/* Меню: выбор уровня. После финала в списке появляется ещё одна строка, концерт. */
import { audioInit } from '@/game/core/audio';
import { store } from '@/game/core/save';
import { openGig } from '@/game/engine/gig';
import { pressed } from '@/game/engine/input';
import { startLevel } from '@/game/engine/levelFlow';
import { menuCount } from '@/game/engine/progress';
import { game } from '@/game/engine/state';
import { LEVELS } from '@/game/levels/index';

/** Строка, под которой прячется концерт и финал. */
export const CONCERT = LEVELS.length;
/** Сколько строк показывать: закрытые уровни видны, но бледные. */
export const menuRows = () => Math.max(LEVELS.length, menuCount());
export const isLocked = (i: number) => i < CONCERT && i >= store.unlocked;

export function playLevel(i: number) {
  if (game.mode !== 'title' || isLocked(i)) return;
  audioInit();
  game.menuIndex = i;
  if (i >= CONCERT) openGig(0);
  else startLevel(i);
}
export function stepMenu() {
  const n = menuCount();
  if (pressed.l) game.menuIndex = Math.max(0, game.menuIndex - 6);
  if (pressed.r) game.menuIndex = Math.min(n - 1, game.menuIndex + 6);
  if (pressed.u) game.menuIndex = (game.menuIndex + n - 1) % n;
  if (pressed.d || pressed.a) game.menuIndex = (game.menuIndex + 1) % n;
  if (pressed.u && !pressed.j) pressed.ok = 0;
  if (pressed.ok && game.tick > 20) playLevel(game.menuIndex);
}
