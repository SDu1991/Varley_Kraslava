import { VIEW_H, VIEW_W, ctx } from '@/game/core/canvas';
import { season } from '@/game/engine/season';
import { game } from '@/game/engine/state';
import { hash2 } from '@/game/render/seasonal';

/* погода: лепестки, пух, листья, снег */
export function drawWeather(cx: number, w = VIEW_W, h = VIEW_H, se = season, k = 1, g = ctx) {
  const t = game.tick,
    md = (a: number, n: number) => ((a % n) + n) % n,
    N = Math.round(([34, 16, 34, 80][se] * k * w) / 320);
  for (let i = 0; i < N; i++) {
    const z = 0.5 + hash2(i, 1) * 0.7,
      ph = hash2(i, 2) * 6.28;
    let x, y;
    if (se === 3) {
      x = md(hash2(i, 3) * w * 3 - t * 0.22 * z + Math.sin(t / 38 + ph) * 7 - cx * z * 0.7, w + 8) - 4;
      y = md(hash2(i, 4) * h * 2 + t * 0.62 * z, h + 8) - 4;
      const q = z > 0.95 ? 2 : 1;
      g.fillStyle = z > 0.7 ? '#ffffff' : '#d4e4f6';
      g.fillRect(Math.round(x), Math.round(y), q, q);
    } else if (se === 2) {
      x = md(hash2(i, 3) * w * 3 - t * 0.55 * z + Math.sin(t / 24 + ph) * 9 - cx * z * 0.8, w + 12) - 6;
      y = md(hash2(i, 4) * h * 2 + t * 0.5 * z, h + 10) - 5;
      const f = Math.floor(t / 9 + i) % 3;
      g.fillStyle = ['#f08a2a', '#f4c04a', '#d04a2a', '#b86a2a'][i % 4];
      g.fillRect(Math.round(x), Math.round(y), f === 1 ? 1 : 3, f === 1 ? 3 : 2);
    } else if (se === 0) {
      x = md(hash2(i, 3) * w * 3 - t * 0.4 * z + Math.sin(t / 30 + ph) * 8 - cx * z * 0.8, w + 12) - 6;
      y = md(hash2(i, 4) * h * 2 + t * 0.34 * z, h + 8) - 4;
      g.fillStyle = i % 3 ? '#f8b8d0' : '#fff0f6';
      g.fillRect(Math.round(x), Math.round(y), 2, (Math.floor(t / 12 + i) % 2) + 1);
    } else {
      x = md(hash2(i, 3) * w * 3 + t * 0.18 * z + Math.sin(t / 50 + ph) * 12 - cx * z * 0.8, w + 12) - 6;
      y = md(hash2(i, 4) * h * 2 - t * 0.05 * z + Math.sin(t / 34 + ph) * 6, h * 0.8);
      g.fillStyle = '#fffbe8';
      g.globalAlpha = 0.75;
      g.fillRect(Math.round(x), Math.round(y), 1, 1);
      if (z > 0.8) g.fillRect(Math.round(x) + 1, Math.round(y), 1, 1);
      g.globalAlpha = 1;
    }
  }
}
