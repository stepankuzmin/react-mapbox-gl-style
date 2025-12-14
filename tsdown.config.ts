import {defineConfig} from 'tsdown';

export default defineConfig({
  entry: 'src/index.ts',

  format: ['esm'],
  fixedExtension: false,

  // TypeScript declarations
  dts: true,

  // Tree-shaking optimizations
  treeshake: true,

  // Clean dist before build
  clean: true,

  // Source maps for debugging
  sourcemap: true,

  // External dependencies (peer deps + runtime deps bundled separately)
  external: [
    'react',
    'react-reconciler',
    '@mapbox/mapbox-gl-style-spec',
  ],

  // Proper Node.js built-in handling (adds 'node:' prefix)
  nodeProtocol: true,

  target: 'esnext',
});
