import Box from '@mui/material/Box';
import GlobalStyles from '@mui/material/GlobalStyles';
import Typography from '@mui/material/Typography';
import { game } from '@/game/engine/state';
import { COLORS } from '@/theme';
import { GameScreen } from '@/ui/GameScreen';
import { LevelList } from '@/ui/LevelList';
import { Toolbar } from '@/ui/Toolbar';
import { TouchPad } from '@/ui/TouchPad';
import { useGame, useTranslate } from '@/ui/gameStore';
import { usePortrait } from '@/ui/hooks/usePortrait';
import type { LayoutProps } from '@/ui/layouts/types';

/** Страница не прокручивается и не выделяется: пальцы заняты игрой. */
const stillPage = (
  <GlobalStyles
    styles={{
      'html, body': { overflow: 'hidden', overscrollBehavior: 'none' },
      body: { userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' },
    }}
  />
);
const cover = { position: 'fixed', inset: 0, backgroundColor: 'background.default', touchAction: 'none' } as const;

/** На каких экранах нужны кнопки управления. */
const usePadNeeded = () => useGame(() => ['play', 'gig', 'clear', 'end'].includes(game.mode));

/** Телефон стоит: сверху игра, под ней кнопки или список уровней. */
function Upright({ onFullscreen, onHelp, rtl }: LayoutProps) {
  const t = useTranslate();
  const inMenu = useGame(() => game.mode === 'title');
  const pad = usePadNeeded();
  return (
    <Box
      sx={{
        ...cover,
        display: 'flex',
        flexDirection: 'column',
        pt: 'env(safe-area-inset-top)',
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <GameScreen sx={{ flex: 'none', width: 1, borderBottom: `3px solid ${COLORS.black}` }} />
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          gap: 1,
          p: '10px 12px',
          '& button': { flex: 1, maxWidth: 76, minWidth: 0, minHeight: 46, p: 0, touchAction: 'manipulation' },
        }}
      >
        <Toolbar onFullscreen={onFullscreen} onHelp={onHelp} />
      </Box>
      <Typography dir={rtl ? 'rtl' : 'ltr'} sx={{ fontSize: 14, color: 'text.secondary', textAlign: 'center' }}>
        {t('Набок — картинка крупнее')}
      </Typography>
      {inMenu && <LevelList />}
      {pad && (
        <TouchPad
          sx={{
            flex: 1,
            minHeight: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: '4px 14px 14px',
            touchAction: 'none',
          }}
          padSx={{
            arrows: {
              gridTemplateAreas: '". u ." "l . r" ". d ."',
              gap: '2px',
              '& button': { width: 'min(62px, 15.5vw)', height: 'min(62px, 15.5vw)' },
            },
            actions: {
              gridTemplateAreas: '". j" "a ."',
              columnGap: '2px',
              '& button:nth-of-type(1)': { width: 'min(92px, 23vw)', height: 'min(92px, 23vw)' },
              '& button:nth-of-type(2)': { width: 'min(74px, 18.5vw)', height: 'min(74px, 18.5vw)', mt: '-10px' },
            },
          }}
        />
      )}
    </Box>
  );
}

const SAFE = 'max(env(safe-area-inset-left), env(safe-area-inset-right))';
/** Игра посередине, а поля по бокам остаются под кнопки. */
const PICTURE = `min(calc(100vw - 2 * (var(--column) + ${SAFE})), 177.78dvh)`;
const SIDE = `calc((100vw - ${PICTURE}) / 2 - ${SAFE})`;

/** Телефон лежит на боку. */
function Sideways({ onFullscreen, onHelp }: LayoutProps) {
  const pad = usePadNeeded();
  const column = {
    position: 'absolute',
    top: 10,
    display: 'flex',
    justifyContent: 'center',
    gap: '4px',
    px: '5px',
    width: SIDE,
  };
  return (
    <Box
      sx={{
        ...cover,
        '--column': '124px',
        '--key': '54px',
        '--jump': '94px',
        '--guitar': '74px',
        '@media (max-width: 719px), (max-height: 339px)': {
          '--column': '106px',
          '--key': '47px',
          '--jump': '80px',
          '--guitar': '64px',
        },
      }}
    >
      <GameScreen sx={{ position: 'absolute', left: '50%', top: '50%', translate: '-50% -50%', width: PICTURE }} />
      {pad && (
        <TouchPad
          sx={{
            position: 'absolute',
            inset: 0,
            pb: 'max(12px, 4vh)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            px: SAFE,
            pointerEvents: 'none',
          }}
          padSx={{
            arrows: {
              width: SIDE,
              justifyContent: 'center',
              justifyItems: 'center',
              gridTemplateAreas: '"u u" "l r" "d d"',
              gap: '4px',
              '& button': { width: 'var(--key)', height: 'var(--key)' },
            },
            actions: {
              width: SIDE,
              justifyContent: 'center',
              justifyItems: 'center',
              gridTemplateAreas: '"j" "a"',
              gap: '12px',
              '& button:nth-of-type(1)': { width: 'var(--jump)', height: 'var(--jump)' },
              '& button:nth-of-type(2)': { width: 'var(--guitar)', height: 'var(--guitar)' },
            },
          }}
        />
      )}
      <Box
        sx={{
          '& button': { flex: 1, maxWidth: 48, minWidth: 0, height: 42, p: 0, touchAction: 'manipulation' },
          '& > *': column,
          '& > :first-of-type': { left: SAFE },
          '& > :last-of-type': { right: SAFE },
        }}
      >
        <Box>
          <Toolbar part="game" onFullscreen={onFullscreen} onHelp={onHelp} />
        </Box>
        <Box>
          <Toolbar part="app" onFullscreen={onFullscreen} onHelp={onHelp} />
        </Box>
      </Box>
    </Box>
  );
}

export function PhoneLayout(props: LayoutProps) {
  const portrait = usePortrait();
  return (
    <>
      {stillPage}
      {portrait ? <Upright {...props} /> : <Sideways {...props} />}
    </>
  );
}
