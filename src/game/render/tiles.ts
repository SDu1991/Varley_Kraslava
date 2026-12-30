import { drawPits } from '@/game/render/pits';
import { drawHedge } from '@/game/render/town';
import { TILE, VIEW_W, ctx } from '@/game/core/canvas';
import { isSolid, tileAt } from '@/game/engine/physics';
import { camera, game, level, movers } from '@/game/engine/state';
import { drawFloes } from '@/game/engine/water';
import { tiles } from '@/game/world/tiles';

export function drawTiles() {
  if (level.th === 'town') drawHedge();
  const T = level.fence ? tiles.garden : tiles[level.th],
    x0 = Math.floor(camera.x / TILE),
    x1 = x0 + VIEW_W / TILE + 1,
    wf = Math.floor(game.tick / 20) % 2;
  for (let y = 0; y < 12; y++)
    for (let x = x0; x <= x1; x++) {
      const c = tileAt(x, y);
      if (c === '.') continue;
      const X = x * TILE - Math.round(camera.x),
        Y = y * TILE - Math.round(camera.y);
      let im = null;
      if (c === '#')
        im = !isSolid(tileAt(x, y - 1))
          ? T.top
          : T.fill2 && !isSolid(tileAt(x, y - 2))
            ? T.fill2
            : T.fills
              ? T.fills[(x * 7 + y * 13) % T.fills.length]
              : T.fill;
      else if (c === 'B') im = T.brick;
      else if (c === '=') im = T.plank;
      else if (c === '?') im = T.jar;
      else if (c === 'X') im = T.used;
      else if (c === '^') im = T.glass;
      else if (c === 'T') im = T.spring;
      else if (c === 's') im = T.slip;
      else if (c === '|') im = T.ladder;
      else if (c === 'h') im = T.hedge;
      else if (c === '~') {
        im = T.water[(wf + x) % 2];
        if (tileAt(x, y - 1) === '~') im = T.water[0];
      }
      if (im) ctx.drawImage(im, X, Y);
      if (c === '?') {
        const bob = Math.sin(game.tick / 10 + x) * 1;
        ctx.fillStyle = '#ffffff40';
        ctx.fillRect(X + 3, Y + 5 + bob, 1, 3);
      }
    }
  drawPits();
  drawFloes();
  for (const m of movers) {
    const X = Math.round(m.x - camera.x),
      Y = Math.round(m.y - camera.y);
    if ((m.dp ?? 0) > 6) ctx.globalAlpha = 0.4;
    for (let i = 0; i < m.w; i += TILE) ctx.drawImage(T.plank, X + i, Y);
    ctx.globalAlpha = 1;
    if (level.th === 'stair') {
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(X + 4, Y - 200, 1, 200);
      ctx.fillRect(X + m.w - 5, Y - 200, 1, 200);
    }
  }
}
