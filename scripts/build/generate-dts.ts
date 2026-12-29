import path from 'node:path';
import glob from 'fast-glob';
import fs from 'fs-extra';
import ts from 'typescript';
import { $ } from 'zx';

const CSS_SIDE_EFFECT_IMPORT = /^import\s+['"][^'"]+\.css['"];?\r?\n/gm;

async function removeCssImports(libPath: string) {
  const files = await glob('**/*.d.ts', { cwd: libPath, absolute: true });

  await Promise.all(
    files.map(async (file) => {
      const content = await fs.readFile(file, 'utf8');
      const updated = content.replace(CSS_SIDE_EFFECT_IMPORT, '');

      if (updated !== content) {
        await fs.writeFile(file, updated);
      }
    })
  );
}

function getModuleSpecifier(node: ts.Node) {
  if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
    return node.moduleSpecifier;
  }

  if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
    return node.argument.literal;
  }

  if (ts.isModuleDeclaration(node)) {
    return node.name;
  }

  return undefined;
}

function getEsmSpecifier(directory: string, name: string, files: Set<string>) {
  const specifier = name.replace(/\.js$/, '');
  const target = path.posix.join(directory, specifier);

  if (files.has(`${target}.d.ts`)) {
    return `${specifier}.mjs`;
  }

  if (files.has(path.posix.join(target, 'index.d.ts'))) {
    return `${specifier.replace(/\/$/, '')}/index.mjs`;
  }

  return undefined;
}

function getEsmDeclaration(file: string, source: string, files: Set<string>) {
  const directory = path.posix.dirname(file);
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest);
  let result = '';
  let offset = 0;

  function visit(node: ts.Node) {
    const specifier = getModuleSpecifier(node);
    if (specifier && ts.isStringLiteral(specifier) && specifier.text.startsWith('.')) {
      const replacement = getEsmSpecifier(directory, specifier.text, files);
      if (replacement) {
        result += source.slice(offset, specifier.getStart(sourceFile) + 1) + replacement;
        offset = specifier.end - 1;
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return result + source.slice(offset);
}

export async function generateDts(packagePath: string, packageName: string) {
  await $({ cwd: packagePath })`npx tsc --project tsconfig.build.json`;

  const libPath = path.join(packagePath, 'lib');
  await removeCssImports(libPath);

  if (packageName !== '@mantine/tiptap') {
    await fs.copy(path.join(libPath, 'index.d.ts'), path.join(libPath, 'index.d.mts'));
    return;
  }

  const files = new Set(await glob('**/*.d.ts', { cwd: libPath }));

  for (const file of files) {
    const source = await fs.readFile(path.join(libPath, file), 'utf8');
    const output = path.join(libPath, file.replace(/\.d\.ts$/, '.d.mts'));
    await fs.writeFile(output, getEsmDeclaration(file, source, files));
  }
}
