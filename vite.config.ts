import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (name: string) => fileURLToPath(new URL(`./${name}.html`, import.meta.url));

export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
  },
  build: {
    rollupOptions: {
      input: {
        home: page('index'),
        next: page('next'),
        syOs: page('sy-os'),
        pad: page('pad'),
        lite: page('lite'),
        vision: page('vision'),
        open: page('open'),
        downloads: page('downloads'),
        about: page('about'),
      },
    },
  },
});
