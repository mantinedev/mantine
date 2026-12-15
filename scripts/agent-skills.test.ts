/** @jest-environment node */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const describeSkills = process.platform === 'win32' ? describe.skip : describe;
const syncVersions = path.resolve('.agents/skills/sync-versions/scripts/sync_versions.py');
const approveCI = path.resolve('.agents/skills/resolve-issue/scripts/approve-fork-ci.sh');
let cwd: string;

function run(command: string, ...args: string[]) {
  return execFileSync(command, args, {
    cwd,
    env: { HOME: cwd, PATH: `${cwd}:${process.env.PATH}` },
    encoding: 'utf8',
    stdio: 'pipe',
  });
}

function mockGitHub(script: string) {
  fs.writeFileSync(path.join(cwd, 'gh'), `#!/bin/sh\nset -eu\n${script}`, { mode: 0o755 });
}

describeSkills('agent skills', () => {
  beforeEach(() => {
    cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'mantine-skills-'));
  });

  afterEach(() => {
    fs.rmSync(cwd, { force: true, recursive: true });
  });

  it('previews and syncs published releases across pages without losing existing metadata', () => {
    const file = path.join(cwd, 'packages/@mantinex/mantine-meta/src/versions.ts');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const original = `export const allVersions = [
  {
    version: '9.1.0',
    date: 'May 26, 2026',
    github: 'existing',
    link: 'https://mantine.dev/changelog/9-1-0',
    patches: [
      {
        version: '9.1.1',
        date: 'May 27, 2026',
      },
    ],
  },
];
export const latest = allVersions[0];`;
    fs.writeFileSync(file, original);
    mockGitHub(`
      case "$*" in *--paginate*--slurp*) ;; *) exit 1 ;; esac
      cat <<'JSON'
[
  [
    {"tag_name":"11.0.0","prerelease":true,"published_at":"2026-08-01T00:00:00Z"},
    {"tag_name":"10.0.0","published_at":"2026-07-01T00:00:00Z"},
    {"tag_name":"9.1.2","published_at":"2026-06-28T00:00:00Z"}
  ],
  [
    {"tag_name":"9.1.1","published_at":"2026-06-27T00:00:00Z"},
    {"tag_name":"9.1.0","published_at":"2026-06-26T00:00:00Z"}
  ]
]
JSON`);

    expect(run('python3', syncVersions, '--dry-run')).toContain('9.1.2');
    expect(fs.readFileSync(file, 'utf8')).toBe(original);
    run('python3', syncVersions);
    const result = fs.readFileSync(file, 'utf8');
    expect(result).not.toContain('11.0.0');
    expect(result).toContain('https://github.com/mantinedev/mantine/releases/tag/10.0.0');
    expect(result).toContain('https://v9.mantine.dev/changelog/9-1-0');
    expect(result).toContain("github: 'existing'");
    expect(result).toContain('June 26, 2026');
    expect(result).toContain('June 27, 2026');
    expect(result).toContain('export const latest = allVersions[0];');
    expect(run('python3', syncVersions)).toContain('Already up to date');
  });

  it('deduplicates and sorts existing patches even when there are no new releases', () => {
    const file = path.join(cwd, 'packages/@mantinex/mantine-meta/src/versions.ts');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const series = (major: number) => `  {
    version: '${major}.0.0',
    date: 'May 1, 2026',
    github: 'existing',
    link: 'existing',
    patches: [
      {
        version: '${major}.0.1',
        date: 'May 2, 2026',
      },
      {
        version: '${major}.0.10',
        date: 'May 3, 2026',
      },
      {
        version: '${major}.0.1',
        date: 'May 4, 2026',
      },
    ],
  },`;
    fs.writeFileSync(file, `export const allVersions = [\n${series(9)}\n${series(6)}\n];`);
    mockGitHub(`echo '[[{"tag_name":"9.0.1","published_at":"2026-05-02T00:00:00Z"}]]'`);
    run('python3', syncVersions);
    const result = fs.readFileSync(file, 'utf8');
    expect(result.match(/version: '9\.0\.\d+'/g)).toEqual([
      "version: '9.0.0'",
      "version: '9.0.10'",
      "version: '9.0.1'",
    ]);
    expect(result).toContain(series(6));
    expect(run('python3', syncVersions)).toContain('Already up to date');
  });

  it('refuses to approve a fork run if the PR head changed during the lookup', () => {
    const sha = 'a'.repeat(40);
    mockGitHub(`
      case "$*" in
        "pr view "*) echo "OPEN $(cat head)" ;;
        *"runs?"*) echo 42 ;;
        *"/runs/42 "*) echo '${'b'.repeat(40)}' > head; printf '${sha}\\tpull_request\\taction_required\\t123\\tfork/mantine\\tpatch\\n' ;;
        *"/approve") touch approved ;;
        *) exit 1 ;;
      esac`);
    fs.writeFileSync(path.join(cwd, 'head'), sha);
    expect(() => run(approveCI, '123', sha)).toThrow('not the reviewed commit');
    expect(fs.existsSync(path.join(cwd, 'approved'))).toBe(false);
  });

  it('requires an unambiguous PR before approving a fork run with no linked PRs', () => {
    const sha = 'a'.repeat(40);
    mockGitHub(`
      case "$*" in
        "pr view "*) echo "OPEN ${sha}" ;;
        *"runs?"*) exit 0 ;;
        "api graphql "*) echo 42 ;;
        *"/runs/42 "*) printf '${sha}\\tpull_request\\taction_required\\t-\\tfork/mantine\\tpatch\\n' ;;
        *"/pulls"*"head=fork:patch"*"state=all"*) cat prs ;;
        *"/approve") touch approved ;;
        *) exit 1 ;;
      esac`);
    const prs = path.join(cwd, 'prs');
    const head = `fork/mantine\tpatch\t${sha}`;
    fs.writeFileSync(prs, `123\t${head}\n456\t${head}\n`);
    expect(() => run(approveCI, '123', sha)).toThrow('not uniquely associated');
    expect(fs.existsSync(path.join(cwd, 'approved'))).toBe(false);
    fs.writeFileSync(prs, `123\t${head}\n`);
    expect(run(approveCI, '123', sha)).toContain('approved run 42');
    expect(fs.existsSync(path.join(cwd, 'approved'))).toBe(true);
  });
});
