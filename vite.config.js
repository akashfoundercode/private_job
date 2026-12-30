import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
export default defineConfig({
  plugins: [react({ include: /\.(js|jsx)$/ }), tailwind()],
  esbuild: { loader: 'jsx', include: /src\/.*\.(js|jsx)$/, exclude: [] },
  optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
});
