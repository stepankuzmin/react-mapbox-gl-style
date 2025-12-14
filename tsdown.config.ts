import {defineConfig} from 'tsdown';

export default defineConfig({
  entry: 'src/index.ts',

  dts: true,
  clean: true,
  format: ['esm'],
  target: 'esnext',
  treeshake: true,
  sourcemap: true,
  nodeProtocol: true,
  fixedExtension: false,

  external: [
    'react',
    'react-reconciler',
    '@mapbox/mapbox-gl-style-spec',
  ]
});
