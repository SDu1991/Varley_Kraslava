import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import '@fontsource/handjet/600.css';
import '@fontsource/handjet/700.css';
import { App } from '@/App';
import { imagesReady } from '@/game/assets';
import { pageTheme } from '@/theme';

/** Буквы всех алфавитов игры: латиница, кириллица, латышские знаки и идиш. */
const LETTERS = 'аЯaZāźіאשﭏ';
const PATIENCE_MS = 5000;

const fontsReady = () =>
  Promise.all(['600', '700'].map((weight) => document.fonts.load(`${weight} 20px Handjet`, LETTERS)));
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

// Шрифт и картинки ждём, но не вечно: без них игра тоже запустится.
await Promise.race([Promise.allSettled([fontsReady(), imagesReady()]), wait(PATIENCE_MS)]);

const root = document.getElementById('root');
if (!root) throw new Error('В index.html нет <div id="root">');
createRoot(root).render(
  <StrictMode>
    <ThemeProvider theme={pageTheme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
);
