import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const page = process.env.TACTO_PAGE === 'skills' ? 'skills' : 'main';
const entry = page === 'skills' ? 'site/skills.html' : 'site/index.html';

export default defineConfig({
  root: 'site',
  base: './',
  publicDir: false,
  server: { port: 5174, open: false, fs: { allow: ['..'] } },
  build: {
    outDir: '../dist-site',
    emptyOutDir: page === 'main',
    reportCompressedSize: false,
    assetsInlineLimit: 0,
    rollupOptions: { input: { [page]: resolve(import.meta.dirname, entry) } },
  },
});
