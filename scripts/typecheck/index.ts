import { spawnSync } from 'node:child_process';
import os from 'node:os';

const projects = {
  core: 'scripts/typecheck/core.json',
  packages: 'scripts/typecheck/packages.json',
  docs: 'scripts/typecheck/docs.json',
  'mantine.dev': 'apps/mantine.dev',
  'help.mantine.dev': 'apps/help.mantine.dev',
  'ai.mantine.dev': 'apps/ai.mantine.dev',
  'themes.mantine.dev': 'apps/themes.mantine.dev',
};

if (!process.env.CI && os.getPriority() < os.constants.priority.PRIORITY_BELOW_NORMAL) {
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
}

for (const [name, project] of Object.entries(projects)) {
  process.stdout.write(`Typechecking ${name}...\n`);
  const args = [
    '--max-old-space-size=2048',
    require.resolve('typescript/bin/tsc'),
    '--project',
    project,
    '--noEmit',
    '--incremental',
    '--tsBuildInfoFile',
    `.cache/typecheck/${name}.tsbuildinfo`,
    ...process.argv.slice(2),
  ];
  const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
  if (result.error) {
    throw result.error;
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
