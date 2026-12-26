import { defineConfig } from 'vite'

// The highlight reel and match viewer as an ES module for apps that embed it
// (the 1.6 Competitive launcher and website). Dependencies are bundled in.
export default defineConfig({
  build: {
    outDir: 'dist/reel',
    emptyOutDir: true,
    sourcemap: false,
    lib: { entry: 'src/reel/index.ts', formats: ['es'], fileName: () => 'reel.js' },
    // The AAC encoder is a file of its own, loaded only where the browser has none.
    rollupOptions: { output: { chunkFileNames: '[name].js' } }
  }
})
