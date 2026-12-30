import { AUGU2 } from '@/game/backgrounds/augustovka';
import { FOUNTAIN_FRAMES } from '@/game/backgrounds/fountain';
import { BACKGROUNDS } from '@/game/backgrounds/index';
import { GRASS, ROOFS, WALL } from '@/game/backgrounds/palace';
import { quietPark } from '@/game/backgrounds/park';
import { BRICK_HOUSE, PHARMACY } from '@/game/backgrounds/pharmacy';
import { DAUGAVA_PHOTO } from '@/game/backgrounds/river';
import { CATHOLIC_CHURCH, ORTHODOX_CHURCH } from '@/game/backgrounds/street';
import { drawTown } from '@/game/render/town';
import { GROUND_ROW, TILE, VIEW_H, VIEW_W, ctx } from '@/game/core/canvas';
import { drawText } from '@/game/core/text';
import { season } from '@/game/engine/season';
import { boss, camera, game, level } from '@/game/engine/state';
import { DECO } from '@/game/sprites/deco';

export function drawBg() {
  const th = level.th,
    cx = camera.x;
  if (th === 'town') drawTown(cx);
  else if (th === 'augu') {
    const B = BACKGROUNDS.augu;
    ctx.drawImage(B.sky, 0, 0);
    const fx = -(cx * 0.1) % 640,
      fy = Math.round(GROUND_ROW * TILE - camera.y - 126 + camera.y * 0.2);
    ctx.drawImage(B.far, fx, fy);
    ctx.drawImage(B.far, fx + 640, fy);
    const mx = -Math.round(cx * 0.4),
      my = Math.round(GROUND_ROW * TILE - camera.y - 104);
    ctx.drawImage(B.mid, mx, my);
    {
      const cl = Math.round(80 * TILE + 46 - cx);
      if (cl < VIEW_W) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(Math.max(0, cl), 0, VIEW_W, VIEW_H);
        ctx.clip();
        ctx.drawImage(AUGU2, -Math.round(cx * 0.68), Math.round(GROUND_ROW * TILE - camera.y - 80));
        ctx.restore();
      }
    }
  } else if (th === 'park' && level.fence) {
    const B = BACKGROUNDS.park;
    ctx.drawImage(B.sky, 0, 0);
    const gy = GROUND_ROW * TILE - camera.y;
    const rx = -(cx * 0.15) % 640;
    ctx.drawImage(ROOFS, Math.round(rx), Math.round(gy - 114));
    ctx.drawImage(ROOFS, Math.round(rx) + 640, Math.round(gy - 114));
    const wx = -((cx * 0.4) % 256);
    for (let x = wx; x < VIEW_W; x += 256) ctx.drawImage(WALL, Math.round(x), Math.round(gy - 56));
    ctx.fillStyle = '#2a4a22';
    ctx.fillRect(0, Math.round(gy - 12), VIEW_W, 14);
    const gx = -((cx * 0.7) % 128);
    for (let x = gx; x < VIEW_W; x += 128) ctx.drawImage(GRASS, Math.round(x), Math.round(gy - 24));
  } else if (th === 'park') {
    const B = { ...BACKGROUNDS.park };
    if (level.nopal) B.mid = quietPark();
    ctx.drawImage(B.sky, 0, 0);
    const fx = -(cx * 0.1) % 640,
      fy = Math.round(GROUND_ROW * TILE - camera.y - 120 + camera.y * 0.2);
    ctx.drawImage(B.far, fx, fy);
    ctx.drawImage(B.far, fx + 640, fy);
    const mx = -(cx * 0.42) % 640,
      my = Math.round(GROUND_ROW * TILE - camera.y - 104);
    ctx.drawImage(B.mid, mx, my);
    ctx.drawImage(B.mid, mx + 640, my);
  } else if (th === 'street') {
    const B = BACKGROUNDS.street;
    ctx.drawImage(B.sky, 0, 0);
    const fx = -(cx * 0.12) % 640,
      fy = Math.round(GROUND_ROW * TILE - camera.y - 118 + camera.y * 0.2);
    ctx.drawImage(B.far, fx, fy);
    ctx.drawImage(B.far, fx + 640, fy);
    const ax = Math.round(749 - cx * 0.45),
      u = cx - 1300,
      au = Math.abs(u),
      sl = Math.sign(u) * (au < 150 ? 0 : au < 250 ? ((au - 150) * (au - 150)) / 200 : au - 200),
      gy = GROUND_ROW * TILE - camera.y;
    if (CATHOLIC_CHURCH.complete && CATHOLIC_CHURCH.naturalWidth) {
      const x = Math.round(ax - 27 + u * 0.1 + sl * 0.23 - 41);
      if (x > -90 && x < VIEW_W + 4) ctx.drawImage(CATHOLIC_CHURCH, x, Math.round(gy - 118 + camera.y * 0.2));
    }
    if (ORTHODOX_CHURCH.complete && ORTHODOX_CHURCH.naturalWidth) {
      const x = Math.round(ax + 45 + u * 0.06 + sl * 0.17 - (ORTHODOX_CHURCH.naturalWidth >> 1));
      if (x > -90 && x < VIEW_W + 40) {
        const by = Math.round(gy - 25 + camera.y * 0.12);
        ctx.fillStyle = season === 3 ? '#dfe8f5' : '#3a2a55';
        for (let i = 0; i < 34; i++) {
          const e = Math.round(3 + i * 1.1 + i * i * 0.05);
          ctx.fillRect(x - e, by - 4 + i, ORTHODOX_CHURCH.naturalWidth + e * 2, 1);
        }
        ctx.drawImage(ORTHODOX_CHURCH, x, by - ORTHODOX_CHURCH.naturalHeight);
      }
    }
    const mx = -(cx * 0.45) % 640,
      my = Math.round(gy - 104),
      x0 = ax - 171,
      x1 = ax + 155;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-9, -30, VIEW_W + 18, VIEW_H + 60);
    ctx.rect(x0, -30, x1 - x0, VIEW_H + 60);
    ctx.clip('evenodd');
    ctx.drawImage(B.mid, mx, my);
    ctx.drawImage(B.mid, mx + 640, my);
    ctx.restore();
    if (ax + 82 < VIEW_W && ax > -154) ctx.drawImage(BRICK_HOUSE, ax + 82, my + 27);
    if (x0 < VIEW_W + 4 && x1 > -4 && PHARMACY.naturalWidth)
      ctx.drawImage(PHARMACY, ax - 170, my + 107 - PHARMACY.naturalHeight);
  } else if (th === 'river' && DAUGAVA_PHOTO.complete && DAUGAVA_PHOTO.naturalWidth) {
    const iw = DAUGAVA_PHOTO.naturalWidth,
      span = Math.max(1, level.w * TILE - VIEW_W),
      px = Math.round((cx / span) * (iw - VIEW_W));
    ctx.fillStyle = '#3a2a3a';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const ry = Math.round(-4 - (camera.y - 12) * 0.3);
    ctx.drawImage(DAUGAVA_PHOTO, -px, ry);
    for (let i = 0; i < 46; i++) {
      const x = ((i * 73 + game.tick * (0.15 + (i % 5) * 0.05)) % (VIEW_W + 40)) - 20,
        y = ry + 108 + ((i * 37) % 34),
        k = Math.sin(game.tick / 14 + i * 1.7);
      if (k > 0.2) {
        ctx.fillStyle = i % 3 ? '#ffd0a0' : '#fff0d8';
        ctx.globalAlpha = k * 0.7;
        ctx.fillRect(Math.round(x), y, 2 + (i % 4), 1);
      }
    }
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#f0c0d0';
    for (let i = 0; i < 5; i++) {
      const x = ((i * 90 + game.tick * 0.25) % (VIEW_W + 120)) - 100;
      ctx.fillRect(Math.round(x), ry + 104 + (i % 3) * 4, 80, 3);
    }
    ctx.globalAlpha = 1;
  } else if (th === 'yard' || th === 'river') {
    const B = BACKGROUNDS[th];
    ctx.drawImage(B.sky, 0, 0);
    const fx = -(cx * 0.15) % 640;
    ctx.drawImage(B.far, fx, 40);
    ctx.drawImage(B.far, fx + 640, 40);
    const mx = -(cx * 0.4) % 640;
    ctx.drawImage(B.mid, mx, 58 - camera.y * 0.3);
    ctx.drawImage(B.mid, mx + 640, 58 - camera.y * 0.3);
  } else {
    const B = BACKGROUNDS[th === 'garden' ? 'hall' : th];
    const mx = -(cx * 0.5) % 640;
    ctx.drawImage(B.wall, mx, -camera.y * 0.5);
    ctx.drawImage(B.wall, mx + 640, -camera.y * 0.5);
  }
  if (th !== 'town') {
    const gy = Math.round(GROUND_ROW * TILE + 6 - camera.y);
    if (th === 'river') {
      const wi = season === 3;
      ctx.fillStyle = wi ? '#3f6796' : '#8a4a6a';
      ctx.fillRect(0, gy, VIEW_W, VIEW_H - gy);
      ctx.fillStyle = wi ? '#a8d0f0' : '#f0a0a0';
      ctx.fillRect(0, gy + 3, VIEW_W, 1);
    } else {
      ctx.fillStyle = '#0b0816';
      ctx.fillRect(0, gy, VIEW_W, VIEW_H - gy);
      ctx.fillStyle = '#1a1430';
      ctx.fillRect(0, gy, VIEW_W, 3);
    }
  }
  for (const d of level.deco) {
    if (d.k === 'isign' && level.boss && boss && boss.st !== 'dead') continue;
    const im = d.k === 'fount' ? FOUNTAIN_FRAMES[season === 3 ? 4 : Math.floor(game.tick / 7) % 4] : DECO[d.k];
    const x = d.x * TILE - camera.x,
      y = d.y * TILE - im.height - camera.y;
    if (x > -im.width - 4 && x < VIEW_W + 20) ctx.drawImage(im, Math.round(x), Math.round(y));
    if (d.k === 'sign' && x > -60 && x < VIEW_W) {
      drawText('KRĀSLAVA', Math.round(x) + 23, Math.round(y) + 5, '#2a5ad8', 'center', 5, false);
    }
    if (d.k === 'tsign' && x > -80 && x < VIEW_W) {
      d.t?.forEach((l, i) => drawText(l, Math.round(x) + 38, Math.round(y) + 4 + i * 7, '#3a2414', 'center', 5, false));
    }
    if (d.k === 'tsignw' && x > -130 && x < VIEW_W) {
      d.t?.forEach((l, i) => drawText(l, Math.round(x) + 64, Math.round(y) + 5 + i * 9, '#3a2414', 'center', 6, false));
    }
  }
  if (th === 'boss') {
    drawText('ЩИТОК', Math.round(316 - camera.x * 0.5), Math.round(40 - camera.y * 0.5), '#3a3a3a', 'center', 6, false);
  }
}
