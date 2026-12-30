import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Относительные пути: сборка работает и в корне сайта, и в папке, как на GitHub Pages.
  base: './',
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // Вся игра — один файл на мегабайт (370 КБ при загрузке), делить её незачем.
  build: { chunkSizeWarningLimit: 1200 },
  server: {
    port: 5173,
    // Раскомментируй, чтобы открыть игру с телефона в той же сети Wi-Fi:
    // host: true,
  },
});
