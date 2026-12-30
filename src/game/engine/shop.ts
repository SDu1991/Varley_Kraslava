import { SFX } from '@/game/core/audio';
import { GROUND_ROW, TILE } from '@/game/core/canvas';
import { translate } from '@/game/core/i18n';
import { pickOne } from '@/game/core/math';
import { PAL } from '@/game/core/palette';
import { save, store } from '@/game/core/save';
import { AMP_SHOP_TICKS, giveAmp } from '@/game/engine/amps';
import { popup } from '@/game/engine/effects';
import { pressed } from '@/game/engine/input';
import { grow } from '@/game/engine/player';
import { camera, game, level, player, stats } from '@/game/engine/state';
import { BEER, FIRST_AID, FISH_OIL, KEFIR, MEGAPHONE, STRING_ICON, TONOMETER, VITAMIN } from '@/game/sprites/items';
import type { ShopItem } from '@/game/types';

const SHOP: ShopItem[] = [
  {
    n: 'Кефир',
    d: 'лечит одно сердечко',
    c: 8,
    im: KEFIR,
    no: () => (player.hp >= 3 ? 'Ты и так здоровый как бык!' : false),
    buy: () => {
      player.hp++;
      SFX.item();
      return 'Пей, родной. Вчерашний!';
    },
  },
  {
    n: 'Пивас',
    d: 'Варлей растёт, потом — раж',
    c: 15,
    im: BEER,
    no: () => (player.big && player.super ? 'Тебе хватит, милок.' : false),
    buy: () => {
      grow();
      return player.super ? 'Только не дыши на меня!' : 'Ишь, как вымахал!';
    },
  },
  {
    n: 'Новая струна',
    d: 'аккорд летит дальше, 60 секунд',
    c: 15,
    im: STRING_ICON,
    no: () => (player.strT > 30 * 60 ? 'Ещё эта не порвалась!' : false),
    buy: () => {
      giveAmp('str', AMP_SHOP_TICKS);
      SFX.chord();
      return 'Немецкая! Из-под прилавка.';
    },
  },
  {
    n: 'Мегафон',
    d: 'для ража: отрыжка дальше, 60 сек',
    c: 15,
    im: MEGAPHONE,
    no: () => (player.mgT > 30 * 60 ? 'Батарейки ещё живые!' : false),
    buy: () => {
      giveAmp('mega', AMP_SHOP_TICKS);
      SFX.burp();
      return player.super ? 'С первомайской демонстрации!' : 'Два пивка — и на всю Краславу!';
    },
  },
];
export const nearShop = () =>
  level.shopX !== undefined && Math.abs(player.x + player.w / 2 - level.shopX) < 26 && !player.dead;
export const sprats = () => store.purse + stats.coins - (stats.spent || 0);
export function openShop() {
  pressed.u = pressed.j = pressed.ok = 0;
  player.vx = 0;
  SFX.door();
  game.shop = {
    sel: 0,
    msg: pickOne(['Чего изволим, рокер?', 'Шпроты вперёд, товар потом!', 'Рубли, латы, евро — не беру. Шпроты!']),
  };
}
export function closeShop() {
  if (!game.shop) return;
  if (game.shop.k === 'apt') {
    game.shop = null;
    popup(
      player.x - 34,
      GROUND_ROW * TILE - 58,
      pickOne(['Не хворайте!', 'Шапку поправьте!', 'Берегите связки!']),
      PAL.g,
    );
    return;
  }
  game.shop = null;
  popup(
    (level.shopX ?? 0) - 26,
    GROUND_ROW * TILE - 66,
    pickOne(['Заходи ещё!', 'Банку верни!', 'Не фальшивь там!']),
    PAL.c,
  );
}
export function shopBuy() {
  const h = game.shop;
  if (!h) return;
  const it = shopList()[h.sel];
  if (!it) {
    closeShop();
    return;
  }
  const no = it.no();
  if (no) {
    h.msg = no;
    SFX.bump();
    return;
  }
  if (sprats() < it.c) {
    h.msg = translate('Не хватает! Ещё # — и твоё.').replace('#', String(it.c - sprats()));
    SFX.bump();
    return;
  }
  const t = Math.min(store.purse, it.c);
  store.purse -= t;
  stats.spent = (stats.spent || 0) + it.c - t;
  SFX.coin();
  h.msg = it.buy();
  save();
}
export function updateShop() {
  const h = game.shop;
  if (!h) return;
  const n = shopList().length + 1;
  if (pressed.u) h.sel = (h.sel + n - 1) % n;
  else if (pressed.d) h.sel = (h.sel + 1) % n;
  else if (pressed.a) closeShop();
  else if (pressed.j || pressed.ok) shopBuy();
}
/* ---------- аптека: дверь, товары, аптекарша ---------- */
/* L.apt — аптека в ряду домов на «Улицах», L.aptW — простая аптека во дворе */
export const aptX = () => (level.aptW ? Math.round(level.aptW - camera.x) : Math.round(749 - camera.x * 0.45) + 55);
export const nearApt = () =>
  !!(level.apt || level.aptW) && !player.dead && Math.abs(player.x + player.w / 2 - camera.x - aptX()) < 14;
const PRESSURE_JOKES = [
  'Сто двадцать на рок-н-ролл!',
  'Пульс — чистый хард-рок. Норма!',
  'Давление как в трубе под ямой.',
  'Стрелка просит автограф.',
  'Аппарат запел. Вам на сцену!',
];
const APTSHOP: ShopItem[] = [
  {
    n: 'Аптечка',
    d: 'лечит все сердечки',
    c: 12,
    im: FIRST_AID,
    no: () => (player.hp >= 3 ? 'Вы здоровы. Не занимайте очередь!' : false),
    buy: () => {
      player.hp = 3;
      SFX.item();
      return 'Подуть? Нет? Тогда следующий!';
    },
  },
  {
    n: 'Рыбий жир',
    d: 'быстрее и выше прыжок, 30 секунд',
    c: 10,
    im: FISH_OIL,
    no: () => (player.fishT > 20 * 60 ? 'Хватит, вы и так блестите!' : false),
    buy: () => {
      player.fishT = 30 * 60;
      SFX.grow();
      return 'Из шпрот! Родственная душа.';
    },
  },
  {
    n: 'Витаминка',
    d: 'спасёт от одного удара',
    c: 12,
    im: VITAMIN,
    no: () => (player.shield ? 'Одной хватит. Рассасывайте!' : false),
    buy: () => {
      player.shield = 1;
      SFX.item();
      return 'Кислая? Значит, настоящая.';
    },
  },
  {
    n: 'Измерить давление',
    d: 'бесплатно, для рокеров',
    c: 0,
    im: TONOMETER,
    no: () => false,
    buy: () => {
      SFX.talk();
      return pickOne(PRESSURE_JOKES);
    },
  },
];
export const shopList = () => (game.shop && game.shop.k === 'apt' ? APTSHOP : SHOP);
export function openApt() {
  pressed.u = pressed.j = pressed.ok = 0;
  player.buf = 0;
  player.vx = 0;
  SFX.door();
  game.shop = {
    k: 'apt',
    sel: 0,
    msg: pickOne(['Что беспокоит? Кроме музыки.', 'Рецепт есть? А шпроты?', 'Тише, рокер, тут люди лечатся!']),
  };
}
