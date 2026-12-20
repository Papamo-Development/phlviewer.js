import { defineConfig } from 'vite'
import solid from 'vite-plugin-solid'

// Game folders the reel dev page reads maps, WADs and models from, searched in order.
const gameDir = (process.env.REEL_GAME_DIR ?? 'C:/16competitive/cs16-legacy').replace(/\\/g, '/')
// Extra asset folders, such as custom content, searched before the game folders.
const extraDirs = (process.env.REEL_EXTRA_DIRS ?? '').split(';').filter(Boolean).map((dir) => dir.replace(/\\/g, '/'))
// Folders the dev page may load demos from with ?demo=<path>; never asset roots.
const demoDirs = (process.env.REEL_DEMO_DIRS ?? '').split(';').filter(Boolean).map((dir) => dir.replace(/\\/g, '/'))
const reelGameRoots = [...extraDirs, `${gameDir}/cstrike`, `${gameDir}/valve`].map(
  (root) => `/@fs/${root.replace(/^\//, '')}`
)

export default defineConfig({
  server: { fs: { allow: ['.', gameDir, ...extraDirs, ...demoDirs] } },
  plugins: [solid()],
  build: {
    sourcemap: true,
    lib: {
      entry: 'src/index.ts',
      name: 'HLViewer',
      fileName: (format) => (format === 'es' ? 'hlviewer.js' : 'hlviewer.min.js'),
      formats: ['es', 'umd'],
    },
  },
  define: {
    REEL_GAME_ROOTS: JSON.stringify(reelGameRoots),
    VERSION: `'${require('./package.json').version}'`,
  },
})
