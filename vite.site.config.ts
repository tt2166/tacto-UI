import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: 'site',
  base: './',
  publicDir: false,
  server: { port: 5174, open: false, fs: { allow: ['..'] } },
  build: {
    outDir: '../dist-site',
    emptyOutDir: true,
    reportCompressedSize: false,
    assetsInlineLimit: 0,
    rollupOptions: { input: { main: resolve(import.meta.dirname, 'site/index.html'), skills: resolve(import.meta.dirname, 'site/skills.html') } },
  },
});
