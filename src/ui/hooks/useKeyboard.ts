import { useEffect } from 'react';
import { audioInit, toggleMute } from '@/game/core/audio';
import { closeAlbum, openAlbum } from '@/game/engine/album';
import { openGig } from '@/game/engine/gig';
import { press, pressed, release, releaseKeys, type Button } from '@/game/engine/input';
import { openLang } from '@/game/engine/language';
import { restartLevel } from '@/game/engine/levelFlow';
import { openSeason } from '@/game/engine/season';
import { game } from '@/game/engine/state';

const BUTTONS: Record<string, Button | undefined> = {
  ArrowLeft: 'l',
  KeyA: 'l',
  ArrowRight: 'r',
  KeyD: 'r',
  ArrowUp: 'u',
  KeyW: 'u',
  ArrowDown: 'd',
  KeyS: 'd',
  Space: 'j',
  KeyZ: 'j',
  KeyX: 'a',
  KeyJ: 'a',
  KeyK: 'a',
  ShiftLeft: 'a',
};
const COMMANDS: Record<string, (() => void) | undefined> = {
  KeyP: () => (pressed.pause = 1),
  Escape: () => (pressed.pause = 1),
  KeyM: toggleMute,
  KeyC: openSeason,
  KeyL: openLang,
  KeyR: restartLevel,
  KeyB: () => (game.mode === 'album' ? closeAlbum() : openAlbum()),
  KeyG: () => {
    if (game.mode === 'title') openGig(1);
  },
};
/** Кнопку на странице выбрали клавишей Tab: пробел и Enter должны нажать её, а не прыгнуть. */
const pressesPageButton = (e: KeyboardEvent) =>
  (e.code === 'Space' || e.code === 'Enter') && e.target instanceof Element && !!e.target.closest('button, a');

/** Клавиатура. Пока открыта справка, игра клавиш не слышит. */
export function useKeyboard(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || pressesPageButton(e)) return;
      const command = COMMANDS[e.code];
      if (command) {
        if (!e.repeat) command();
        return;
      }
      const button = BUTTONS[e.code];
      if (button) {
        press(button);
        if (button === 'u') pressed.ok = 1;
        if (button === 'l' || button === 'r') pressed[button] = 1; // в меню стрелку можно держать
        e.preventDefault();
      }
      if (e.code === 'Enter') pressed.ok = 1;
      audioInit();
    };
    const up = (e: KeyboardEvent) => {
      const button = BUTTONS[e.code];
      if (button) release(button);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', releaseKeys);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', releaseKeys);
      releaseKeys();
    };
  }, [enabled]);
}
