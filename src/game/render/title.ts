import { BACKGROUNDS } from '@/game/backgrounds/index';
import { VIEW_W, ctx } from '@/game/core/canvas';
import { PAL } from '@/game/core/palette';
import { game } from '@/game/engine/state';
import { drawWeather } from '@/game/render/weather';
import { SLED } from '@/game/sprites/ride';
import { VARLEY } from '@/game/sprites/varley';
import { tiles } from '@/game/world/tiles';

export function drawTitle() {
  const B = BACKGROUNDS.park;
  ctx.drawImage(B.sky, 0, 0);
  {
    const fx = -(game.tick * 0.05) % 640;
    ctx.drawImage(B.far, fx, 28);
    ctx.drawImage(B.far, fx + 640, 28);
    const mx = -(game.tick * 0.3 + 180) % 640;
    ctx.drawImage(B.mid, mx, 44);
    ctx.drawImage(B.mid, mx + 640, 44);
  }
  const T = tiles.park;
  for (let x = 0; x < VIEW_W / 16 + 2; x++) {
    ctx.drawImage(T.top, x * 16 - ((game.tick * 0.6) % 16), 148);
    ctx.drawImage(T.fill, x * 16 - ((game.tick * 0.6) % 16), 164);
  }
  drawWeather(game.tick * 0.6);
  ctx.drawImage(VARLEY.run[Math.floor(game.tick / 6) % 4], 196, 127);
  {
    const b = Math.floor(game.tick / 9) % 2;
    ctx.drawImage(SLED, 134, 126 + b);
    ctx.fillStyle = PAL.k;
    ctx.fillRect(140, 143, 6, 6);
    ctx.fillRect(168, 143, 6, 6);
  }
}
