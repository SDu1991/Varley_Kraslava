import { useEffect, useMemo, useRef } from 'react';
import Box from '@mui/material/Box';
import { ThemeProvider, useTheme, type SxProps, type Theme } from '@mui/material/styles';
import { audioInit } from '@/game/core/audio';
import { canvas, fitCanvas } from '@/game/core/canvas';
import { gigHit } from '@/game/engine/gig';
import { pressed } from '@/game/engine/input';
import { render } from '@/game/engine/render';
import { game } from '@/game/engine/state';
import type { Mode } from '@/game/types';
import { screenTheme } from '@/theme';
import { useGame, useTranslate } from '@/ui/gameStore';
import { Album } from '@/ui/screens/Album';
import { Concert } from '@/ui/screens/Concert';
import { Ending } from '@/ui/screens/Ending';
import { LanguagePicker } from '@/ui/screens/LanguagePicker';
import { LevelClear } from '@/ui/screens/LevelClear';
import { PauseScreen } from '@/ui/screens/PauseScreen';
import { Playing } from '@/ui/screens/Playing';
import { Quiz } from '@/ui/screens/Quiz';
import { SeasonPicker } from '@/ui/screens/SeasonPicker';
import { TitleMenu } from '@/ui/screens/TitleMenu';

const SCREENS: Record<Mode, React.ComponentType> = {
  lang: LanguagePicker,
  season: SeasonPicker,
  title: TitleMenu,
  album: Album,
  play: Playing,
  clear: LevelClear,
  quiz: Quiz,
  gig: Concert,
  end: Ending,
};

/** Нажатие мимо кнопок: снять паузу, ударить по струне или листать дальше. */
function tapScreen(e: React.PointerEvent<HTMLElement>) {
  audioInit();
  if (e.target instanceof Element && e.target.closest('button')) return;
  if (game.paused) pressed.pause = 1;
  else if (game.mode === 'gig' && game.gig.st === 'play') {
    const box = e.currentTarget.getBoundingClientRect();
    gigHit(Math.min(2, Math.floor(((e.clientX - box.left) / box.width) * 3)));
  } else if (game.mode === 'play' ? game.dialog : !['title', 'lang', 'season', 'album'].includes(game.mode)) {
    // в вопросе и перед концертом надо нажать на саму кнопку
    const needsChoice = (game.mode === 'quiz' && !game.quiz.done) || (game.mode === 'gig' && game.gig.st === 'intro');
    if (!needsChoice) pressed.ok = 1;
  }
}

/** Экран игры: внизу холст, на котором рисует движок, сверху интерфейс на Material UI. */
export function GameScreen({ sx }: { sx?: SxProps<Theme> }) {
  const world = useRef<HTMLDivElement>(null);
  const page = useTheme();
  const theme = useMemo(() => screenTheme(page), [page]);
  const t = useTranslate();
  const mode = useGame(() => game.mode);
  const paused = useGame(() => game.paused);
  const Current = SCREENS[mode];

  // Холст создаёт игра, React только ставит его на место и следит за чёткостью.
  useEffect(() => {
    const place = world.current;
    if (!place) return;
    place.append(canvas);
    const refit = () => {
      fitCanvas();
      render();
    };
    const resize = new ResizeObserver(refit);
    resize.observe(canvas);
    return () => {
      resize.disconnect();
      canvas.remove();
    };
  }, []);

  return (
    <Box
      component="main"
      aria-label={t('Варлей: поход за дичью')}
      onPointerDown={tapScreen}
      sx={[
        {
          position: 'relative',
          aspectRatio: '16 / 9',
          overflow: 'hidden',
          containerType: 'inline-size',
          backgroundColor: '#000',
          touchAction: 'none',
          userSelect: 'none',
          '& canvas': { imageRendering: 'pixelated' },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Box
        ref={world}
        sx={{ '& > canvas': { display: 'block', width: 1, height: 1 }, position: 'absolute', inset: 0 }}
      />
      <ThemeProvider theme={theme}>
        <Box sx={{ position: 'absolute', inset: 0, color: 'text.primary' }}>
          <Current />
          {paused && <PauseScreen canRestart={mode === 'play'} />}
        </Box>
      </ThemeProvider>
    </Box>
  );
}
