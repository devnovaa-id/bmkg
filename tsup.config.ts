import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'cuaca/index': 'src/cuaca/index.ts',
    'gempa/index': 'src/gempa/index.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  splitting: false,
  target: 'es2022',
  platform: 'neutral',
  treeshake: true,
  minify: false,
});
