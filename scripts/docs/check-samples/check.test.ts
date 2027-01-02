import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { check } from './check';
import type { Sample } from './sample';

it('checks imports across tabs without borrowing another sample’s declarations', () => {
  const directory = mkdtempSync(path.resolve('.docs-samples-test-'));
  const samples: Sample[] = [
    {
      source: 'example.demo.tsx',
      name: 'example',
      files: [
        {
          fileName: 'Demo.tsx',
          code: "import { label } from './data'; const element = <b>{label}{sibling}</b>;",
        },
        { fileName: 'data.ts', code: "export const label = 'Hello';" },
        { fileName: 'globals.d.ts', code: 'declare const sibling: string;' },
      ],
    },
    {
      source: 'example.mdx',
      name: 'example',
      line: 10,
      files: [
        {
          fileName: 'Demo.tsx',
          code: "import { Button } from '@mantine/core';\n<Button typo>{sibling}</Button>;",
        },
      ],
    },
  ];
  try {
    const { failures } = check(samples, directory);
    expect(failures).toHaveLength(1);
    expect(failures[0].source).toBe('example.mdx:10');
    expect(failures[0].diagnostics).toEqual([
      expect.stringMatching(/TS2322: .*typo/),
      expect.stringContaining("Cannot find name 'sibling'"),
    ]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

it('rechecks an unchanged sample after an imported type changes between runs', () => {
  const root = mkdtempSync(path.resolve('.docs-samples-test-'));
  const api = path.join(root, 'api.ts');
  const sample: Sample = {
    source: 'options.mdx',
    name: 'options',
    files: [
      {
        fileName: 'Demo.ts',
        code: "import type { Options } from '../../api'; const options: Options = { active: true };",
      },
    ],
  };
  const run = () => check([sample], mkdtempSync(path.join(root, 'run-')), path.join(root, 'cache'));
  try {
    writeFileSync(api, 'export interface Options { active: boolean }');
    expect(run()).toEqual({ failures: [], cachedFiles: 0 });
    writeFileSync(api, 'export interface Options { active: string }');
    const {
      failures: [failure],
      cachedFiles,
    } = run();
    expect(cachedFiles).toBe(0);
    expect(failure.diagnostics).toEqual([expect.stringContaining('TS2322')]);
    expect(run()).toEqual({ failures: [failure], cachedFiles: 1 });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
