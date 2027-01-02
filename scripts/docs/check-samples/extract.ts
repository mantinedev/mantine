import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import glob from 'fast-glob';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';
import type { MantineDemo } from '@mantinex/demo';
import { getCodeArray } from '../../../packages/@mantinex/demo/src/ConfiguratorDemo/get-code-array';
import { hash, isScript, Sample } from './sample';

const parser = unified().use(remarkParse).use(remarkMdx);
const extensions: Record<string, string> = {
  js: 'js',
  javascript: 'js',
  jsx: 'jsx',
  ts: 'ts',
  typescript: 'ts',
  tsx: 'tsx',
};

export function mdxSamples(source: string, content: string) {
  const samples: Sample[] = [];
  visit(parser.parse({ path: source, value: content }), 'code', (node) => {
    const extension = extensions[node.lang?.toLowerCase() || ''];
    if (extension) {
      const files = [{ fileName: `Demo.${extension}`, code: node.value }];
      samples.push({ source, name: hash(files), files, line: node.position!.start.line + 1 });
    }
  });
  return samples;
}

function demoFiles(
  demo: MantineDemo
): { fileName?: string; language?: string; code: string }[] | undefined {
  if (demo.type === 'configurator') {
    const state = Object.fromEntries(demo.controls.map((c) => [c.prop, c.initialValue]));
    return getCodeArray({ ...demo, state });
  }
  if (demo.type === 'styles-api') {
    return [
      { fileName: 'Demo.tsx', code: demo.code.replaceAll('{{props}}', '') },
      ...(demo.files ?? []),
    ];
  }
  if (demo.type !== 'code') {
    throw new Error('Unknown demo type');
  }
  return typeof demo.code === 'string' ? [{ fileName: 'Demo.tsx', code: demo.code }] : demo.code;
}

async function demoSamples(directory: string, filter: string) {
  const paths = [
    ...glob
      .sync(
        [
          'packages/@docs/demos/src/demos/**/*.demo*.{ts,tsx}',
          'apps/help.mantine.dev/src/demos/**/*.demo*.{ts,tsx}',
        ],
        { ignore: ['**/*.story.*', '**/*.test.*'] }
      )
      .sort(),
    ...glob.sync('packages/@docs/demos/src/demos/**/index.ts').sort(),
  ];
  if (!paths.some((file) => file.includes(filter))) {
    return [];
  }
  const outfile = path.join(directory, 'demos.mjs');
  await build({
    stdin: {
      contents: paths.map((file, i) => `export * as d${i} from './${file}';`).join('\n'),
      resolveDir: process.cwd(),
    },
    outfile,
    bundle: true,
    tsconfig: 'tsconfig.json',
    platform: 'node',
    format: 'esm',
    plugins: [
      {
        name: 'workspace-packages',
        setup(context) {
          context.onResolve({ filter: /^[^./]/ }, ({ path: id }) =>
            /^@(mantine|mantinex|docs)?\//.test(id) ? undefined : { path: id, external: true }
          );
        },
      },
    ],
    loader: { '.css': 'text', '.svg': 'text' },
    logLevel: 'silent',
  });
  const modules = await import(pathToFileURL(outfile).href);
  const samples: Sample[] = [];
  const seen = new Set<MantineDemo>();
  for (const [i, source] of paths.entries()) {
    for (const [name, demo] of Object.entries<MantineDemo>(modules[`d${i}`])) {
      if (
        demo &&
        typeof demo === 'object' &&
        'type' in demo &&
        'component' in demo &&
        !seen.has(demo)
      ) {
        seen.add(demo);
        if (!source.includes(filter)) {
          continue;
        }
        const files = demoFiles(demo)?.map(({ fileName, language = 'tsx', code }, index) => ({
          fileName: fileName ?? `Demo${index || ''}.${extensions[language] || 'txt'}`,
          code: code.trim(),
        }));
        if (files?.some((file) => isScript(file.fileName))) {
          samples.push({ source, name, files });
        }
      }
    }
  }
  return samples;
}

export async function extract(directory: string, filter: string) {
  const find = (patterns: string[]) =>
    glob
      .sync(patterns)
      .filter((p) => p.includes(filter))
      .sort();
  const pages = find(['apps/{mantine.dev,help.mantine.dev}/src/**/*.mdx']);
  return [
    ...(await demoSamples(directory, filter)),
    ...pages.flatMap((page) => mdxSamples(page, readFileSync(page, 'utf8'))),
  ];
}
