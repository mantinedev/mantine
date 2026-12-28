import { execFileSync } from 'node:child_process';

const master = process.argv[2];
if (!/^[a-f0-9]{40}$/.test(master)) {
  throw new Error('Usage: node upcoming-releases.mjs <master-sha>');
}

const { version } = JSON.parse(
  execFileSync('git', ['show', `${master}:package.json`], { encoding: 'utf8' })
);
const current = version.match(/^\d+\.\d+(?=\.)/)?.[0];
if (!current) {
  throw new Error(`Invalid master version: ${version}`);
}

const pages = JSON.parse(
  execFileSync(
    'gh',
    [
      'api',
      '--hostname',
      'github.com',
      '--paginate',
      '--slurp',
      'repos/mantinedev/mantine/branches?per_page=100',
    ],
    { encoding: 'utf8' }
  )
);
const { compare } = new Intl.Collator('en', { numeric: true });
const branches = pages
  .flat()
  .filter(({ name }) => /^\d+\.\d+$/.test(name) && compare(name, current) > 0);
for (const { name, commit } of branches.sort((a, b) => compare(a.name, b.name))) {
  console.log(`${name}\t${commit.sha}`);
}
