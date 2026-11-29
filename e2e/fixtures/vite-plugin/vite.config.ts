import { defineConfig } from 'vite';
import waku from 'waku/vite';

export default defineConfig({
  plugins: [
    waku({
      basePath: '/app/',
      srcDir: 'app',
      rscBase: 'MY_RSC',
    }),
  ],
});
