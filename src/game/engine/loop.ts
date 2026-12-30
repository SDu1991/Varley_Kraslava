import { SFX } from '@/game/core/audio';
import { TILE, VIEW_H, VIEW_W } from '@/game/core/canvas';
import { translate } from '@/game/core/i18n';
import { clamp } from '@/game/core/math';
import { stepAlbum, updateSeen } from '@/game/engine/album';
import { tickAmps } from '@/game/engine/amps';
import { catfishActive, updateArena } from '@/game/engine/catfishBoss';
import { updateEnding } from '@/game/engine/ending';
import { updateEntities } from '@/game/engine/entities';
import { updateFestival } from '@/game/engine/festivals';
import { stepGig } from '@/game/engine/gig';
import { pressed } from '@/game/engine/input';
import { stepLang } from '@/game/engine/language';
import { camX, nextLevel } from '@/game/engine/levelFlow';
import { updatePlayer } from '@/game/engine/player';
import { stepMenu } from '@/game/engine/menu';
import { startQuiz, stepQuiz } from '@/game/engine/quiz';
import { stepSeason } from '@/game/engine/season';
import { closeShop, updateShop } from '@/game/engine/shop';
import {
  burpWaves,
  camera,
  game,
  level,
  particles,
  player,
  popups,
  setBurpWaves,
  setParticles,
  setPopups,
  stats,
} from '@/game/engine/state';

/* ---------- цикл ---------- */
export function step() {
  if (game.mode === 'play' && !game.paused && !game.shop) {
    if (!game.dialog) tickAmps();
    for (const w of burpWaves) w.r += 7;
    if (burpWaves.length) setBurpWaves(burpWaves.filter((w) => w.r < w.R));
  }
  game.tick++;
  if (pressed.pause && game.mode === 'play') {
    if (game.shop) closeShop();
    else game.paused = !game.paused;
  }
  if (game.mode === 'lang') stepLang();
  else if (game.mode === 'season') stepSeason();
  else if (game.mode === 'title') stepMenu();
  else if (game.mode === 'gig') {
    if (pressed.pause) game.paused = !game.paused;
    else if (!game.paused) stepGig();
  } else if (game.mode === 'quiz') stepQuiz();
  else if (game.mode === 'album') stepAlbum();
  else if (game.mode === 'play' && !game.paused) {
    if (game.dialog) {
      const d = game.dialog,
        line = translate(d.lines[d.i][1]);
      if (d.c < line.length) {
        d.c += 0.7;
        if (game.tick % 3 === 0) SFX.talk();
      }
      if (pressed.ok || pressed.a) {
        if (d.c < line.length) d.c = line.length;
        else {
          d.i++;
          d.c = 0;
          if (d.i >= d.lines.length) {
            const fn = d.done;
            game.dialog = null;
            if (fn) fn();
          }
        }
      }
    } else if (game.shop) updateShop();
    else {
      stats.t++;
      if (game.banner > 0) game.banner--;
      updatePlayer();
      updateArena();
      updateEntities();
      updateSeen();
      updateFestival();
    }
    for (const q of particles) {
      q.t--;
      q.vy += q.g || 0;
      q.x += q.vx;
      q.y += q.vy;
    }
    setParticles(particles.filter((q) => q.t > 0));
    for (const t of popups) t.t--;
    setPopups(popups.filter((t) => t.t > 0));
    const tx = catfishActive()
        ? (level.arena ?? 0) * TILE
        : camX(level.ride ? player.x - 44 : player.x + 5 - VIEW_W / 2 + player.dir * 24),
      ty = clamp(player.y - VIEW_H / 2 + 20, -20, 12 * TILE - VIEW_H);
    camera.x += (tx - camera.x) * 0.1;
    camera.y += (ty - camera.y) * 0.1;
  } else if (game.mode === 'clear') {
    if (game.tick > 40 && pressed.ok) {
      pressed.ok = 0;
      if (!startQuiz(game.levelIndex)) nextLevel();
    }
  } else if (game.mode === 'end') updateEnding();
  pressed.j = pressed.a = pressed.u = pressed.d = pressed.ok = pressed.pause = pressed.l = pressed.r = 0;
}
