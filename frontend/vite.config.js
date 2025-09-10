import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Any request that starts with /api will be proxied
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});