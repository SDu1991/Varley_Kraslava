import { store } from '@/game/core/save';
import { LEVELS, LEVEL_FOOD } from '@/game/levels/index';

/* ---------- финал: три концовки ---------- */
export const menuCount = () =>
  store.unlocked >= LEVELS.length && store.best[LEVELS.length - 1] ? LEVELS.length + 1 : store.unlocked;
export const endingsFound = () => Object.keys(store.ends).length;
export const gameOnTable = () =>
  LEVEL_FOOD.reduce((a, f, i) => a + (f.length ? Math.min(3, store.best[i]?.food ?? 0) : 0), 0);
