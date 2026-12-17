import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/design/demo/',
  plugins: [react(), tailwindcss()],
  // The site build runs first and owns dist/design, so this build must not empty it.
  build: { outDir: '../../dist/design/demo', emptyOutDir: false },
  server: { port: 5175, proxy: { '/design/api': 'http://localhost:8787' } },
});
