import { SFX } from '@/game/core/audio';
import { ctx } from '@/game/core/canvas';
import { PAL } from '@/game/core/palette';
import { popup, puff } from '@/game/engine/effects';
import { overlaps } from '@/game/engine/physics';
import { camera, player } from '@/game/engine/state';
import { MEGAPHONE, STRING_ICON } from '@/game/sprites/items';
import type { Entity } from '@/game/types';

export const AMP_PICKUP_TICKS = 25 * 60;
export const AMP_SHOP_TICKS = 60 * 60;
const AMP_MAX_TICKS = 90 * 60;
export const hasString = () => player.strT > 0;
export const hasMegaphone = () => player.mgT > 0;
export function giveAmp(kind: 'mega' | 'str', t: number) {
  const k = kind === 'mega' ? 'mgT' : 'strT';
  player[k] = Math.min(AMP_MAX_TICKS, (player[k] || 0) + t);
}
export function tickAmps() {
  if (player.dead) return;
  if (player.super) {
    if (player.mgT > 0 && --player.mgT === 0) {
      SFX.shrink();
      popup(player.x - 24, player.y - 12, 'Мегафон сел!', PAL.r);
    }
  } else if (player.strT > 0 && --player.strT === 0) {
    SFX.shrink();
    popup(player.x - 24, player.y - 12, 'Струна лопнула!', PAL.r);
  }
}
export function updateAmpPickup(e: Entity) {
  if (e.off > 0) {
    e.off--;
    return;
  }
  if (!overlaps(player, e) || player.dead) return;
  const m = player.super;
  giveAmp(m ? 'mega' : 'str', AMP_PICKUP_TICKS);
  if (m) SFX.burp();
  else SFX.chord();
  puff(e.x + 7, e.y + 6, 12, m ? '#9ad040' : '#7ad0ff', 1.4);
  popup(e.x - 46, e.y - 10, m ? 'Мегафон! Отрыжка дальше' : 'Струна! Аккорд дальше', m ? '#9ad040' : PAL.c);
  if (e.re) e.off = 20 * 60;
  else e.dead = 1;
}
export function drawAmp(e: Entity) {
  if (e.off > 0) return;
  const b = Math.sin(e.t / 11) * 2,
    X = Math.round(e.x - camera.x + 7),
    Y = Math.round(e.y - camera.y + 6 + b),
    m = player.super;
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = m ? '#9ad040' : '#7ad0ff';
  ctx.fillRect(X - 10, Y - 7, 20, 14);
  ctx.fillRect(X - 7, Y - 10, 14, 20);
  ctx.globalAlpha = 1;
  const im = m ? MEGAPHONE : STRING_ICON;
  ctx.drawImage(im, X - (im.width >> 1), Y - (im.height >> 1));
}
