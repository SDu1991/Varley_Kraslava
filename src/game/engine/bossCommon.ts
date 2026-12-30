import { createEntity } from '@/game/engine/factory';
import { SFX, playMusic } from '@/game/core/audio';
import { TILE } from '@/game/core/canvas';
import { PAL } from '@/game/core/palette';
import { hitCatfish } from '@/game/engine/catfishBoss';
import { countEnd, countHit } from '@/game/engine/countBoss';
import { puff } from '@/game/engine/effects';
import { boss, entities, game, setShots } from '@/game/engine/state';
import { WATER_LINE } from '@/game/engine/water';
import type { Boss, Entity } from '@/game/types';

export const isBoss = (e: Entity): e is Boss => e.k === 'Z' || e.k === 'V' || e.k === 'Y';
export const isBossHidden = (b: Boss) =>
  (b.k === 'V' && b.a !== undefined && b.a < 0.6) ||
  (b.k === 'Y' && ((b.st !== 'leap' && b.st !== 'spit' && b.st !== 'stun') || b.y > WATER_LINE - 6));
export function bossHit(b: Boss, n: number) {
  if (b.inv > 0 || b.st === 'dead' || b.st === 'intro' || isBossHidden(b)) return;
  b.hp -= n;
  b.inv = 30;
  SFX.boss();
  puff(b.x + 10, b.y + 10, 8, PAL.y);
  if (b.k === 'Y') {
    hitCatfish(b);
    return;
  }
  if (b.k === 'V') {
    if (b.hp <= 0) countEnd(b);
    else countHit(b);
    return;
  }
  if (b.hp <= 0) {
    b.hp = 0;
    b.st = 'dead';
    b.en = 0;
    setShots([]);
    playMusic(null);
    setTimeout(() => {
      if (boss !== b) return;
      game.dialog = {
        lines: [
          ['Сосед', 'Ладно-ладно! Играйте… но до одиннадцати!'],
          ['Варлей', 'Договорились. Заходи на холодец.'],
        ],
        i: 0,
        c: 0,
        done: () => {
          entities.push(createEntity({ k: 'E', x: 19 * TILE - 7, y: 8 * TILE - 32, w: 30, h: 48 }));
          SFX.door();
        },
      };
    }, 700);
  }
}
