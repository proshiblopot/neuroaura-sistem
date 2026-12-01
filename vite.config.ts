import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function excludeAistudioAssetsPlugin(): Plugin {
  return {
    name: 'exclude-aistudio-assets',
    closeBundle() {
      const target = path.resolve(__dirname, 'dist', 'assets', 'aistudio');
      if (fs.existsSync(target)) {
        fs.rmSync(target, { recursive: true, force: true });
      }
    },
  };
}

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [react(), excludeAistudioAssetsPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
});
