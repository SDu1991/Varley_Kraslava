import { SFX, audioInit } from '@/game/core/audio';
import { VIEW_W } from '@/game/core/canvas';
import { makeSprite } from '@/game/core/pixels';
import { save, store } from '@/game/core/save';
import { FESTIVALS } from '@/game/engine/festivals';
import { clearPressed, pressed } from '@/game/engine/input';
import { QUESTION_COUNT } from '@/game/engine/quizData';
import { camera, entities, game, level } from '@/game/engine/state';
import { ENDINGS } from '@/game/levels/dialogues';
import { LEVELS } from '@/game/levels/index';
import { CATFISH } from '@/game/sprites/catfish';
import { COUNT } from '@/game/sprites/count';
import {
  CAT,
  DOG,
  DUCK,
  GRANDPA,
  GRANNY,
  GULL,
  HEDGE,
  NEIGHBOUR,
  PETROVICH,
  ROACH,
  SQUIRREL,
} from '@/game/sprites/creatures';
import { DECO } from '@/game/sprites/deco';
import { ICE_FLOES, NEW_YEAR_TREE, PUMPKIN, WREATH } from '@/game/sprites/festive';
import { FOOD_IMAGES } from '@/game/sprites/food';
import { NOTE_GOLD } from '@/game/sprites/items';
import type { Picture, Sprite } from '@/game/types';

/* ---------- кого встретили ---------- */
type Creature = [id: string, name: string, about: string, picture: () => Picture];
export const CREATURES: Creature[] = [
  ['r', 'Таракан', 'Боится каблука. Прыгай сверху.', () => ROACH[0]],
  ['h', 'Ёж', 'Колется, прыгать нельзя. Только аккорд.', () => HEDGE[0]],
  ['q', 'Белка', 'Кидается желудями и делает вид, что не она.', () => SQUIRREL[0]],
  ['d', 'Бармалей', 'Бульдог. Разбегается и таранит.', () => DOG[0]],
  ['p', 'Чайка', 'Метит сверху. Не стой под ней.', () => GULL[0]],
  ['U', 'Утка', 'Утащила яблоко. Догони!', () => DUCK[0]],
  ['D', 'Дед', 'Потерял в парке вставную челюсть.', () => GRANDPA[0]],
  ['K', 'Кот', 'Запоминает место, где ты был. Гладить обязательно.', () => CAT[0]],
  ['V', 'Граф', 'Призрак дворца. Не выносит рок.', () => COUNT.fl[0]],
  ['W', 'Петрович', 'Холодильник и лучший друг.', () => PETROVICH],
  ['g', 'Бабка с тазом', 'Не враг. От аккорда засыпает.', () => GRANNY[0]],
  ['Z', 'Сосед', 'Дрель, щиток и плохое настроение.', () => NEIGHBOUR.walk],
  ['Y', 'Сом Степаныч', 'Топит плоты. Бей, когда выныривает.', () => CATFISH.n],
];
export function updateSeen() {
  if (game.tick % 20) return;
  let n = 0;
  const mark = (k: string) => {
    if (!store.seen[k]) {
      store.seen[k] = 1;
      n = 1;
    }
  };
  if (level.ride) mark('W');
  for (const e of entities) {
    if (e.x < camera.x - 4 || e.x > camera.x + VIEW_W - 12) continue;
    const k = e.k === 'r' ? (e.spiky ? 'h' : 'r') : e.k;
    if ('hrqdpUDKVgZY'.includes(k)) mark(k);
  }
  if (n) save();
}
/* ---------- альбом ---------- */
export interface AlbumFact {
  id: string;
  /** уровень, заголовок таблички и её строки */
  l: number;
  t: string;
  b: string[];
}
let albumFactsCache: AlbumFact[] | null = null;
export const albumFacts = () =>
  (albumFactsCache ??= LEVELS.flatMap((f, l) =>
    (f().facts ?? []).map((q, i) => ({ id: l + '-' + i, l, t: q.t, b: q.l })),
  ));
const FESTIVAL_ICONS = [ICE_FLOES[1], WREATH, PUMPKIN, NEW_YEAR_TREE[0]];
interface Trophy {
  t: string;
  /** подсказка, как получить */
  d: string;
  ok: () => unknown;
  im: () => Picture;
  /** название концовки — секрет, пока её не открыли */
  ending?: boolean;
  /** счёт под описанием */
  x?: () => string;
}
export const TROPHIES: Trophy[] = [
  ...ENDINGS.map((e, i) => ({
    t: e.n,
    ending: true,
    d: ['Концовка: дичи меньше десяти.', 'Концовка: десять и больше.', 'Концовка: собрана вся дичь.'][i],
    ok: () => store.ends[i],
    im: () => FOOD_IMAGES[['bread', 'sausage', 'cake'][i]],
  })),
  {
    t: 'Концерт в Духане',
    d: 'Сыграй на три звезды.',
    ok: () => store.gig === 3,
    im: () => NOTE_GOLD,
    x: () => '★'.repeat(store.gig || 0) + '☆'.repeat(3 - (store.gig || 0)),
  },
  {
    t: 'Знаток Краславы',
    d: 'Ответь на все вопросы о городе.',
    ok: () => Object.keys(store.qz).length >= QUESTION_COUNT,
    x: () => Object.keys(store.qz).length + ' / ' + QUESTION_COUNT,
    im: () => DECO.isign,
  },
  { t: 'Гроза Даугавы', d: 'Победи сома в конце реки.', ok: () => store.som, im: () => CATFISH.o },
  ...FESTIVALS.map((f, i) => ({ t: f.n, d: f.h, ok: () => store.fe[i], im: () => FESTIVAL_ICONS[i] })),
];
/** Вкладки: имя, клеток в ряду, сколько всего и сколько найдено. */
export const ALBUM_TABS = [
  { n: 'Таблички', c: 9, N: () => albumFacts().length, ok: () => Object.keys(store.al).length },
  { n: 'Живность', c: 7, N: () => CREATURES.length, ok: () => Object.keys(store.seen).length },
  { n: 'Трофеи', c: 5, N: () => TROPHIES.length, ok: () => TROPHIES.filter((q) => q.ok()).length },
];
export function openAlbum() {
  if (game.mode !== 'title') return;
  audioInit();
  SFX.door();
  game.mode = 'album';
  game.tick = 0;
  game.al = { tab: 0, sel: 0 };
  clearPressed();
}
export function closeAlbum() {
  game.mode = 'title';
  game.tick = 0;
  SFX.bump();
  clearPressed();
}
export function albumTab(tab: number) {
  game.al = { tab, sel: 0 };
  SFX.coin();
}
export function albumSelect(i: number) {
  game.al.sel = i;
  SFX.bump();
}
export function stepAlbum() {
  const a = game.al,
    q = ALBUM_TABS[a.tab],
    n = q.N();
  if (game.tick < 12) return;
  if (pressed.pause || (pressed.ok && !pressed.u)) {
    closeAlbum();
    return;
  }
  if (pressed.a) {
    albumTab((a.tab + 1) % 3);
    return;
  }
  let s = a.sel;
  if (pressed.l) s--;
  if (pressed.r) s++;
  if (pressed.u) s -= q.c;
  if (pressed.d) s += q.c;
  if (s !== a.sel && s >= 0 && s < n) albumSelect(s);
}
const silhouetteCache = new Map<Picture, Sprite>();
export const silhouette = (im: Picture) => {
  let r = silhouetteCache.get(im);
  if (!r) {
    r = makeSprite(im.width, im.height, (p, g) => {
      g.drawImage(im, 0, 0);
      g.globalCompositeOperation = 'source-in';
      p(0, 0, im.width, im.height, '#40356a');
    });
    silhouetteCache.set(im, r);
  }
  return r;
};
