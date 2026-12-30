import { ctx } from '@/game/core/canvas';
import { camera } from '@/game/engine/state';
import type { Flag, Picture } from '@/game/types';

export function drawSprite(img: Picture, x: number, y: number, fl?: Flag) {
  ctx.drawImage(fl && 'f' in img && img.f ? img.f : img, Math.round(x - camera.x), Math.round(y - camera.y));
}
