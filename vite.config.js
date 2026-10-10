import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Split large, rarely-changing libraries into their own cacheable chunks.
        manualChunks: {
          react: ['react', 'react-dom'],
          motion: ['framer-motion'],
          firebase: [
            'firebase/app',
            'firebase/auth',
            'firebase/firestore/lite',
          ],
        },
      },
    },
  },
  test: {
    // Security-rules tests talk to the Firestore emulator (npm run test:rules).
    testTimeout: 30_000,
  },
});
