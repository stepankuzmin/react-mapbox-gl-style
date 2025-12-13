import {defineConfig} from 'tsdown';

export default defineConfig({
  entry: 'src/index.ts',

  // Output format - ESM only
  format: ['esm'],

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

  // Target modern Node.js
  target: 'node18',
});
