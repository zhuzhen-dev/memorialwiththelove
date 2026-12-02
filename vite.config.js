import { defineConfig } from 'vite';

export default defineConfig({
  // 使用相对路径，部署到任意子路径/CDN/静态托管都能直接工作
  base: './',
  base: '/memorialwiththeloved/',
  server: {
    host: true,
    port: 5173,
    https: false
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1024
  }
});
