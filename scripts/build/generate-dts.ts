import path from 'node:path';
import fs from 'fs-extra';
import { $ } from 'zx';

const CSS_SIDE_EFFECT_IMPORT = /^import\s+['"][^'"]+\.css['"];?\r?\n/gm;

async function removeCssImports(libPath: string) {
  const files = await fs.readdir(libPath, { recursive: true, encoding: 'utf-8' });

  await Promise.all(
    files
      .filter((file) => file.endsWith('.d.ts'))
      .map(async (file) => {
        const filePath = path.join(libPath, file);
        const content = await fs.readFile(filePath, 'utf-8');
        const updated = content.replace(CSS_SIDE_EFFECT_IMPORT, '');

        if (updated !== content) {
          await fs.writeFile(filePath, updated);
        }
      })
  );
}

export async function generateDts(packagePath: string) {
  await $({ cwd: packagePath })`npx tsc --project tsconfig.build.json`;

  await removeCssImports(path.join(packagePath, 'lib'));

  // Duplicate the type definitions for ESM
  await fs.copy(
    path.join(packagePath, 'lib/index.d.ts'),
    path.join(packagePath, 'lib/index.d.mts')
  );
}
