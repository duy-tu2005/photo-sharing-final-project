import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/admin': 'http://127.0.0.1:8081',
      '/user': 'http://127.0.0.1:8081',
      '/photosOfUser': 'http://127.0.0.1:8081',
      '/commentsOfPhoto': 'http://127.0.0.1:8081',
      '/photos/new': 'http://127.0.0.1:8081',
      '/images': 'http://127.0.0.1:8081'
    }
  }
});
