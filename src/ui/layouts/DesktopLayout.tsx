import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { COLORS } from '@/theme';
import { GameScreen } from '@/ui/GameScreen';
import { Footer } from '@/ui/HowToPlay';
import { Toolbar } from '@/ui/Toolbar';
import { useTranslate } from '@/ui/gameStore';
import type { LayoutProps } from '@/ui/layouts/types';

/** Компьютер: заголовок, игра в рамке, кнопки и справка. Во весь экран — только игра. */
export function DesktopLayout({ fullscreen, onFullscreen, onHelp, rtl }: LayoutProps) {
  const t = useTranslate();
  const dir = rtl ? 'rtl' : 'ltr';
  return (
    <Box sx={fullscreen ? { height: '100vh', display: 'grid', placeItems: 'center', backgroundColor: '#000' } : {}}>
      {!fullscreen && (
        <Stack
          component="header"
          direction="row"
          dir={dir}
          sx={{
            maxWidth: 1100,
            mx: 'auto',
            p: '18px 16px 8px',
            flexWrap: 'wrap',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            columnGap: 2.25,
          }}
        >
          <Typography variant="h1" sx={{ color: 'primary.main', textShadow: '3px 3px 0 #6a2a1a' }}>
            {t('Варлей: поход за дичью')}
          </Typography>
          <Typography sx={{ color: 'text.secondary' }}>{t('пиксельный платформер из мира «Духана»')}</Typography>
        </Stack>
      )}
      <GameScreen
        sx={
          fullscreen
            ? { width: 'min(100vw, 177.78vh)' }
            : {
                width: 'min(calc(100vw - 48px), 1064px, calc((100vh - 210px) * 1.7778))',
                minWidth: 320,
                mx: 'auto',
                outline: `6px solid ${COLORS.violet}`,
                boxShadow: `0 0 0 9px ${COLORS.black}, 0 14px 0 5px ${COLORS.black}`,
                mt: 1.5,
              }
        }
      />
      {!fullscreen && (
        <>
          <Stack
            direction="row"
            useFlexGap
            spacing={1.25}
            sx={{ flexWrap: 'wrap', justifyContent: 'center', pt: 4, pb: 0.5 }}
          >
            <Toolbar onFullscreen={onFullscreen} onHelp={onHelp} />
          </Stack>
          <div dir={dir}>
            <Footer />
          </div>
        </>
      )}
    </Box>
  );
}
