import { fileURLToPath } from 'node:url';

export default {
  plugins: [
    {
      name: 'workspace-source-aliases',
      config: () => ({
        resolve: {
          alias: [
            {
              find: /^@(mantine|mantinex|mantine-tests|docs)\/([\w-]+)$/,
              replacement: fileURLToPath(
                new URL('./packages/@$1/$2/src/index.ts', import.meta.url)
              ).replaceAll('\\', '/'),
            },
          ],
        },
      }),
    },
  ],
};
