/* Две темы Material UI: обычная для страницы и вторая для экрана игры, где всё меряется игровыми точками. */
import { createTheme, type Theme } from '@mui/material/styles';

export const COLORS = {
  black: '#0b0816',
  night: '#17112a',
  panel: '#221a3d',
  violet: '#3a2d5e',
  violetLight: '#544283',
  frame: '#6a5a9a',
  paper: '#f4ecd8',
  dim: '#a99fc0',
  locked: '#6f6590',
  gold: '#f2c14e',
  red: '#d83a3a',
  wine: '#8a2020',
  blue: '#2a5ad8',
  sky: '#7aa8ff',
  green: '#5aa83a',
  leaf: '#2f6a2a',
  orange: '#f08a2a',
  ice: '#9ad0f0',
  board: '#2a1c12',
};

/** Экран игры — 320 точек в ширину. u(10) — десять таких точек при любом размере экрана. */
export const u = (points: number) => `${+(points / 3.2).toFixed(4)}cqw`;

/** Подсветка под мышью. Пальцу она не нужна: после касания так и осталась бы гореть. */
const HOVER = '@media (hover: hover)';
const FONT = 'Handjet, system-ui, sans-serif';
const palette = {
  mode: 'dark' as const,
  primary: { main: COLORS.gold, contrastText: COLORS.black },
  secondary: { main: COLORS.violet, contrastText: COLORS.paper },
  error: { main: COLORS.red, contrastText: '#ffffff' },
  success: { main: COLORS.green },
  background: { default: COLORS.night, paper: COLORS.panel },
  text: { primary: COLORS.paper, secondary: COLORS.dim, disabled: COLORS.locked },
};

/** Тема страницы: шапка, кнопки под игрой, справка. */
export const pageTheme = createTheme({
  palette,
  shape: { borderRadius: 4 },
  typography: {
    fontFamily: FONT,
    fontWeightRegular: 600,
    fontWeightMedium: 600,
    fontWeightBold: 700,
    h1: { fontSize: 'clamp(26px, 4.6vw, 46px)', fontWeight: 700, lineHeight: 1.15 },
    h2: { fontSize: 24, fontWeight: 600, lineHeight: 1.3 },
    body1: { fontSize: 17.5, fontWeight: 600, lineHeight: 1.6 },
    body2: { fontSize: 16, fontWeight: 600, lineHeight: 1.5 },
    button: { fontSize: 16, fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiButton: {
      defaultProps: { variant: 'contained', color: 'secondary', disableElevation: true },
      styleOverrides: {
        root: {
          minHeight: 40,
          border: `3px solid ${COLORS.black}`,
          backgroundColor: COLORS.panel,
          '&:hover': { backgroundColor: COLORS.panel, [HOVER]: { backgroundColor: COLORS.violet } },
          '&:active': { backgroundColor: COLORS.violetLight },
          '&.Mui-focusVisible': { outline: `3px solid ${COLORS.gold}`, outlineOffset: 2 },
        },
      },
    },
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
  },
});

/** Буква Handjet набрана из клеток, 17 на высоту. Кегль подгоняем так, чтобы клетка ложилась ровно на точки экрана.
    На телефоне точки мелкие, там хватает и половинного шага. */
const density = Math.max(1, Math.round(window.devicePixelRatio || 1));
const cellStep = `${(density > 1 ? 4.25 : 8.5) / density}px`;
const pixelFont = (size: number) => `round(${u(size)}, ${cellStep})`;
const outline = (width: string) =>
  [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
  ]
    .map(([x, y]) => `calc(${x} * ${width}) calc(${y} * ${width}) 0 ${COLORS.black}`)
    .join(', ');
/** Чёрная обводка для надписей поверх мира. */
export const textOutline = outline(u(0.8));

/** Рамка «как в приставке»: чёрный кант, светлая линия, потом панель. */
export const pixelFrame = (line = COLORS.paper) => ({
  borderRadius: 0,
  border: `${u(1)} solid ${line}`,
  boxShadow: `0 0 0 ${u(1)} ${COLORS.black}`,
});

/** Тема экрана игры. Отступы и кегли тут в игровых точках: spacing(4) — четыре точки. */
export const screenTheme = (page: Theme) =>
  createTheme({
    palette: page.palette,
    shape: { borderRadius: 0 },
    spacing: (points: number) => u(points),
    typography: {
      fontFamily: FONT,
      fontWeightRegular: 700,
      fontWeightMedium: 700,
      fontWeightBold: 700,
      h1: { fontSize: pixelFont(37), fontWeight: 700, lineHeight: 0.8 },
      h2: { fontSize: pixelFont(25), fontWeight: 700, lineHeight: 0.9 },
      h3: { fontSize: pixelFont(19), fontWeight: 700, lineHeight: 0.9 },
      h4: { fontSize: pixelFont(15.5), fontWeight: 700, lineHeight: 0.95 },
      body1: { fontSize: pixelFont(12.4), fontWeight: 700, lineHeight: 0.92 },
      body2: { fontSize: pixelFont(9.8), fontWeight: 700, lineHeight: 0.95 },
      button: { fontSize: pixelFont(12.4), fontWeight: 700, lineHeight: 1, textTransform: 'none' },
    },
    components: {
      MuiButtonBase: { defaultProps: { disableRipple: true, tabIndex: 0 } },
      MuiButton: {
        defaultProps: { variant: 'contained', color: 'secondary', disableElevation: true },
        styleOverrides: {
          root: {
            minWidth: 0,
            minHeight: 0,
            padding: `${u(2)} ${u(4)}`,
            ...pixelFrame(COLORS.frame),
            backgroundColor: COLORS.panel,
            color: page.palette.text.primary,
            '&:hover': { ...pixelFrame(COLORS.frame), [HOVER]: pixelFrame(COLORS.paper) },
            '&.Mui-selected, &[aria-pressed=true]': {
              ...pixelFrame(COLORS.gold),
              backgroundColor: COLORS.violetLight,
              color: COLORS.gold,
            },
            '&.Mui-focusVisible': { outline: `${u(1)} solid ${COLORS.gold}`, outlineOffset: u(1) },
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            width: '100%',
            textAlign: 'start',
            '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: COLORS.violetLight },
            '&:hover': { [HOVER]: { backgroundColor: COLORS.violet } },
            '&.Mui-disabled': { opacity: 1, color: page.palette.text.disabled },
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: { root: { borderRadius: 0 }, bar: { transition: 'none', borderRadius: 0 } },
      },
      MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },
    },
  });
