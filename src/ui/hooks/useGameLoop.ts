import { useEffect } from 'react';
import { leaveGame, returnToGame, runGame } from '@/game/engine/runner';
import { publish } from '@/ui/gameStore';

/** Запускает игру, а когда вкладку прячут, ставит её на паузу. */
export function useGameLoop() {
  useEffect(() => {
    const stop = runGame(publish);
    const visibility = () => (document.hidden ? leaveGame() : returnToGame());
    document.addEventListener('visibilitychange', visibility);
    window.addEventListener('pagehide', leaveGame);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('pagehide', leaveGame);
    };
  }, []);
}
