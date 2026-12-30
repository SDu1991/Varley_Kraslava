import { VIEW_W, ctx } from '@/game/core/canvas';
import { clamp } from '@/game/core/math';
import { drawText, textWidth } from '@/game/core/text';
import { burpWaves, camera, particles, player, popups } from '@/game/engine/state';
import { drawSprite } from '@/game/render/sprite';
import { MEGAPHONE } from '@/game/sprites/items';

function drawWaves() {
  for (const w of burpWaves)
    for (let k = 0; k < 3; k++) {
      const q = w.r - k * 13;
      if (q < 8) continue;
      ctx.fillStyle = k ? '#9ad040' : '#e0f8a0';
      ctx.globalAlpha = Math.max(0, 1 - w.r / w.R) * 0.8 + 0.15;
      const n = Math.round(q * 0.7);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        ctx.fillRect(
          Math.round(w.x - camera.x + Math.cos(a) * q) - 1,
          Math.round(w.y - camera.y + Math.sin(a) * q) - 1,
          3,
          3,
        );
      }
      ctx.globalAlpha = 1;
    }
}
function drawMega() {
  const p = player;
  if (!(p.megT > 0) || p.dead || p.crouch) return;
  drawSprite(MEGAPHONE, p.x + p.w / 2 + (p.dir > 0 ? 5 : -20), p.y + 4, p.dir < 0);
}
export function drawParts() {
  drawMega();
  drawWaves();
  for (const q of particles) {
    if (q.img) {
      drawSprite(q.img, q.x, q.y);
      continue;
    }
    ctx.fillStyle = q.col ?? '#ffffff';
    ctx.fillRect(Math.round(q.x - camera.x), Math.round(q.y - camera.y), q.s || 1, q.s || 1);
  }
  for (const t of popups) {
    const a = Math.min(1, t.t / 20);
    ctx.globalAlpha = a;
    const _w = textWidth(t.s, 6);
    let _x = Math.round(t.x - camera.x + (t.s.length * 6 - _w) / 2);
    if (_x > -_w && _x < VIEW_W) _x = clamp(_x, 2, Math.max(2, VIEW_W - _w - 2));
    drawText(t.s, _x, Math.round(t.y - camera.y - (t.stay ? 0 : (70 - t.t) * 0.3)), t.col, 'left', 6);
    ctx.globalAlpha = 1;
  }
}
