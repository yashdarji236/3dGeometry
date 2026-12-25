import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Bundles the template preview into one script, which Download puts inside the HTML file.
export default defineConfig({
  plugins: [react()],
  define: { 'process.env.NODE_ENV': '"production"' },
  publicDir: false,
  build: {
    outDir: 'public/player',
    lib: { entry: 'src/player.jsx', formats: ['iife'], name: 'GeoPlayer', fileName: () => 'player.js' },
  },
});
