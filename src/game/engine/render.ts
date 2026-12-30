import { VIEW_H, VIEW_W, ctx } from '@/game/core/canvas';
import { random } from '@/game/core/math';
import { drawFact } from '@/game/engine/facts';
import { season } from '@/game/engine/season';
import { camera, game, level, setShake, shake } from '@/game/engine/state';
import { drawBg } from '@/game/render/background';
import { drawEnd } from '@/game/render/ending';
import { drawEnts } from '@/game/render/entities';
import { drawGig } from '@/game/render/gig';
import { drawParts } from '@/game/render/particles';
import { drawPlayer } from '@/game/render/player';
import { INDOOR, seasonal } from '@/game/render/seasonal';
import { drawTiles } from '@/game/render/tiles';
import { drawTitle } from '@/game/render/title';
import { drawWeather } from '@/game/render/weather';

export function render() {
  ctx.save();
  if (shake > 0) {
    ctx.translate(random(-2, 2), random(-2, 2));
    setShake(shake - 1);
  }
  if (game.mode === 'lang' || game.mode === 'season' || game.mode === 'album') drawBackdrop();
  else if (game.mode === 'title') seasonal(drawTitle);
  else if (game.mode === 'end') drawEnd();
  else if (game.mode === 'gig') drawGig();
  else {
    const od = !INDOOR.has(level.th),
      bg = () => {
        drawBg();
        drawTiles();
      };
    if (od) seasonal(bg);
    else bg();
    drawEnts();
    drawPlayer();
    drawParts();
    if (od) drawWeather(camera.x);
    drawFact();
  }
  ctx.restore();
}
/* фон для экранов выбора */
function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1e1838');
  g.addColorStop(1, '#3a2d5e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (game.mode !== 'album') drawWeather(game.tick * 0.2, VIEW_W, VIEW_H, season, 0.7);
}
