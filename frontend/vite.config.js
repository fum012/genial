import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // El build se compila dentro de backend/public para que el backend lo sirva.
  // emptyOutDir:false para NO borrar las carpetas img/ y uploads/ en cada compilación.
  build: {
    outDir: '../backend/public',
    emptyOutDir: false,
  },
  server: {
    port: 5175,
    strictPort: true,
    proxy: {
      // Redirige las llamadas /api y /uploads al backend Express en desarrollo.
      '/api': {
        target: 'http://localhost:4100',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:4100',
        changeOrigin: true,
      },
      '/img': {
        target: 'http://localhost:4100',
        changeOrigin: true,
      },
      '/sitemap.xml': { target: 'http://localhost:4100', changeOrigin: true },
      '/robots.txt': { target: 'http://localhost:4100', changeOrigin: true },
    },
  },
});
