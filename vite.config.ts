import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/auto-make-frontend/', // Where GitHub Pages serves the site
  envPrefix: 'REACT_APP_', // Settings with this prefix end up in the public site
  build: { outDir: 'build' },
  server: { port: 3000 },
  preview: { port: 3000 },
});
