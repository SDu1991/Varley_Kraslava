/* Пульс игры: 60 шагов в секунду на любом мониторе, после них один кадр. */
import { resumeAudio, suspendAudio } from '@/game/core/audio';
import { releaseKeys } from '@/game/engine/input';
import { step } from '@/game/engine/loop';
import { render } from '@/game/engine/render';
import { game } from '@/game/engine/state';

const STEP_MS = 1000 / 60;
const MAX_STEPS = 5;

/** Запускает игру и возвращает функцию, которая её останавливает. */
export function runGame(onFrame: () => void) {
  let last = performance.now();
  let behind = 0;
  let request = 0;
  const frame = (now: number) => {
    request = requestAnimationFrame(frame);
    behind += Math.min(100, now - last);
    last = now;
    let steps = 0;
    while (behind >= STEP_MS && steps < MAX_STEPS) {
      step();
      behind -= STEP_MS;
      steps++;
    }
    if (!steps) return;
    render();
    onFrame();
  };
  request = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(request);
}

const isRunning = () =>
  game.mode === 'gig' ? game.gig.st === 'play' : game.mode === 'play' && !game.dialog && !game.shop;

/** Игру свернули или позвонили: пауза и тишина. */
export function leaveGame() {
  releaseKeys();
  if (isRunning()) game.paused = true;
  suspendAudio();
}
export const returnToGame = resumeAudio;
