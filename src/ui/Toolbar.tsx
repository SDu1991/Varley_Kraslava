import type { ReactNode } from 'react';
import Button from '@mui/material/Button';
import FullscreenSharp from '@mui/icons-material/FullscreenSharp';
import HelpOutlineSharp from '@mui/icons-material/HelpOutlineSharp';
import PauseSharp from '@mui/icons-material/PauseSharp';
import PlayArrowSharp from '@mui/icons-material/PlayArrowSharp';
import ReplaySharp from '@mui/icons-material/ReplaySharp';
import VolumeOffSharp from '@mui/icons-material/VolumeOffSharp';
import VolumeUpSharp from '@mui/icons-material/VolumeUpSharp';
import { muted, toggleMute } from '@/game/core/audio';
import { pressed } from '@/game/engine/input';
import { restartLevel } from '@/game/engine/levelFlow';
import { game } from '@/game/engine/state';
import { useGame, useTouch, useTranslate } from '@/ui/gameStore';

interface Tool {
  name: string;
  icon: ReactNode;
  run: () => void;
  hotkey?: string;
  fullscreen?: boolean;
}

interface Props {
  onFullscreen: () => void;
  onHelp: () => void;
  /** game — пауза и «заново», app — звук, полный экран и справка. Без part — всё сразу */
  part?: 'game' | 'app';
}

/** Кнопки под игрой. На телефоне только значки, а пауза и «заново» есть лишь на уровне. */
export function Toolbar({ onFullscreen, onHelp, part }: Props) {
  const t = useTranslate();
  const touch = useTouch();
  const silent = useGame(() => muted);
  const paused = useGame(() => game.paused);
  const playing = useGame(() => game.mode === 'play' || game.mode === 'gig');

  const gameTools: Tool[] = [
    { name: 'Пауза', icon: paused ? <PlayArrowSharp /> : <PauseSharp />, run: () => (pressed.pause = 1), hotkey: 'P' },
    { name: 'Заново', icon: <ReplaySharp />, run: restartLevel, hotkey: 'R' },
  ];
  const appTools: Tool[] = [
    {
      name: silent ? 'Звук: выкл' : 'Звук: вкл',
      icon: silent ? <VolumeOffSharp /> : <VolumeUpSharp />,
      run: toggleMute,
      hotkey: 'M',
    },
    { name: 'Во весь экран', icon: <FullscreenSharp />, run: onFullscreen, fullscreen: true },
    { name: 'Как играть', icon: <HelpOutlineSharp />, run: onHelp },
  ];
  const tools = [...(part !== 'app' && (playing || !touch) ? gameTools : []), ...(part !== 'game' ? appTools : [])];
  return tools.map(({ name, icon, run, hotkey, fullscreen }) => (
    <Button
      key={name}
      onClick={run}
      aria-label={t(name)}
      title={hotkey && !touch ? hotkey : undefined}
      startIcon={touch ? undefined : icon}
      data-fullscreen={fullscreen || undefined}
    >
      {touch ? icon : t(name)}
    </Button>
  ));
}
