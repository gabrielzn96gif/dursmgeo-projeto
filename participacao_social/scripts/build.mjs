import { cp, mkdir } from 'node:fs/promises';

await mkdir('dist/src', { recursive: true });
await Promise.all([
  cp('index.html', 'dist/index.html'),
  cp('assets', 'dist/assets', { recursive: true }),
  cp('src/main.js', 'dist/src/main.js'),
]);
