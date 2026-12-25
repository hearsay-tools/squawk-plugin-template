import { join } from 'node:path';
import { defineConfig } from 'vitest/config';

/** The tests run the built files, which a user installs. `hsq plugins compat` can name another plugin folder. */
const alias = { plugin: join(process.env.HSQ_PLUGIN_DIR ?? import.meta.dirname, 'dist') };

export default defineConfig({
  test: {
    projects: [
      { resolve: { alias }, test: { name: 'server', environment: 'node', include: ['test/*.test.ts'], testTimeout: 30_000 } },
      {
        resolve: { alias },
        test: {
          name: 'screen',
          environment: 'jsdom',
          include: ['test/*.test.tsx'],
          // Without this, Node and Vitest load two copies of react-router, and the screen finds no router.
          server: { deps: { inline: [/\/node_modules\/@hearsay-tools\/squawk\//] } },
        },
      },
    ],
  },
});
