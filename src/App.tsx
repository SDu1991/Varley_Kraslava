import { useCallback, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import { enableTouch } from '@/game/core/device';
import { LANGS, langIndex } from '@/game/core/i18n';
import { game } from '@/game/engine/state';
import { COLORS } from '@/theme';
import { DesktopLayout } from '@/ui/layouts/DesktopLayout';
import { PhoneLayout } from '@/ui/layouts/PhoneLayout';
import { HelpDialog } from '@/ui/HowToPlay';
import { useGame, useTouch, useTranslate } from '@/ui/gameStore';
import { useFullscreen } from '@/ui/hooks/useFullscreen';
import { useGameLoop } from '@/ui/hooks/useGameLoop';
import { useKeyboard } from '@/ui/hooks/useKeyboard';

const YIDDISH = 'yi';

export function App() {
  const root = useRef<HTMLDivElement>(null);
  const [help, setHelp] = useState(false);
  const [toast, setToast] = useState('');
  const t = useTranslate();
  const touch = useTouch();
  const language = useGame(() => LANGS[langIndex].code);
  const fullscreen = useFullscreen(root, setToast);
  useGameLoop();
  useKeyboard(!help);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // первое касание: значит, это телефон или планшет
  useEffect(() => {
    const down = (e: PointerEvent) => {
      if (e.pointerType === 'touch') enableTouch();
    };
    window.addEventListener('pointerdown', down, true);
    return () => window.removeEventListener('pointerdown', down, true);
  }, []);

  const openHelp = useCallback(() => {
    if (game.mode === 'play' || game.mode === 'gig') game.paused = true;
    setHelp(true);
  }, []);
  const closeHelp = useCallback(() => {
    game.paused = false;
    setHelp(false);
  }, []);
  /** Мышь нажала кнопку на странице — снять с неё фокус, чтобы пробел снова прыгал. */
  const blurAfterMouse = (e: React.MouseEvent) => {
    if (e.detail > 0 && document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
  };

  const Layout = touch ? PhoneLayout : DesktopLayout;
  return (
    <Box
      ref={root}
      onClick={blurAfterMouse}
      onContextMenu={touch ? (e) => e.preventDefault() : undefined}
      sx={{ backgroundColor: 'background.default' }}
    >
      <Layout
        fullscreen={fullscreen.active}
        onFullscreen={fullscreen.toggle}
        onHelp={openHelp}
        rtl={language === YIDDISH}
      />
      <HelpDialog open={help} onClose={closeHelp} />
      <Snackbar
        open={!!toast}
        autoHideDuration={4200}
        onClose={() => setToast('')}
        message={<Typography dir="auto">{t(toast)}</Typography>}
        slotProps={{ content: { sx: { backgroundColor: COLORS.paper, color: COLORS.board } } }}
      />
    </Box>
  );
}
