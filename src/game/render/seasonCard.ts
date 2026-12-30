/* Картинка для выбора сезона: сарай, дерево и куст в нужное время года. */
import { getSeasonal } from '@/game/render/seasonal';
import { drawWeather } from '@/game/render/weather';
import { SEASONS } from '@/game/engine/season';
import { DECO } from '@/game/sprites/deco';
import { tiles } from '@/game/world/tiles';
import type { Picture, SeasonIndex } from '@/game/types';

export const CARD_W = 67;
export const CARD_H = 82;
const GROUND = 70;

export function drawSeasonCard(g: CanvasRenderingContext2D, season: SeasonIndex) {
  const sky = g.createLinearGradient(0, 0, 0, 80);
  SEASONS[season].sky.forEach((color, i) => sky.addColorStop(i, color));
  g.fillStyle = sky;
  g.fillRect(0, 0, CARD_W, CARD_H);
  const put = (picture: Picture, x: number, y: number) => g.drawImage(getSeasonal(picture, season), x, y);
  put(DECO.twshed, 22, GROUND - DECO.twshed.height);
  put(DECO.twt1, -3, GROUND + 1 - DECO.twt1.height);
  put(DECO.twb0, 42, GROUND + 2 - DECO.twb0.height);
  for (let i = 0; i < 5; i++) put(tiles.augu.top, i * 16 - 4, GROUND);
  drawWeather(season * 50, CARD_W, GROUND, season, 1.6, g);
}
