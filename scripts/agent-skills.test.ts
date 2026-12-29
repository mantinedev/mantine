/** @jest-environment node */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const describeSkills = process.platform === 'win32' ? describe.skip : describe;
const syncVersions = path.resolve('.agents/skills/sync-versions/scripts/sync_versions.py');
const approveCI = path.resolve('.agents/skills/resolve-issue/scripts/approve-fork-ci.sh');
const releaseReview = path.resolve('.agents/skills/release-review/scripts');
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

  it('requires an open issue, matching reference and skill version before publishing', () => {
    const checkIssue = path.resolve('.agents/skills/contribute/scripts/check-issue.sh');
    const body = path.join(cwd, 'pr.md');
    const footer = 'Prepared with the Mantine `contribute` skill (v1.1).';
    mockGitHub(`
      case "$*" in
        'issue view 12 --repo mantinedev/mantine '*) echo https://github.com/mantinedev/mantine/issues/12 ;;
        'issue view 13 '*) echo https://github.com/mantinedev/mantine/pull/13 ;;
        'issue view 14 '*) exit 0 ;;
        *) exit 1 ;;
      esac`);

    expect(() => run(checkIssue, '13')).toThrow('Expected an open issue');
    expect(() => run(checkIssue, '14')).toThrow('Expected an open issue');
    fs.writeFileSync(body, `Fixes #123\n\n${footer}\n`);
    expect(() => run(checkIssue, '12', body)).toThrow('Expected Fixes #12');
    fs.writeFileSync(body, 'Refs #12\n');
    expect(() => run(checkIssue, '12', body)).toThrow('version footer');
    fs.appendFileSync(body, `\n${footer.replace('v1.1', 'v1')}\n`);
    expect(() => run(checkIssue, '12', body)).toThrow('version footer');
    fs.writeFileSync(body, `Refs #12\n\n${footer}\n`);
    expect(() => run(checkIssue, '12', body)).not.toThrow();
  });

  describe('parallel review', () => {
    const script = path.resolve('.agents/skills/parallel-review/scripts/review.py');
    const review = (...args: string[]) => run('python3', '-B', script, ...args);
    const page = 'apps/mantine.dev/src/pages/core/button.mdx';
    const demo = 'packages/@docs/demos/src/demos/core/Button/Button.demo.basic.tsx';

    beforeEach(() => {
      run('git', 'init');
      run('git', 'config', 'user.name', 'Fixture');
      run('git', 'config', 'user.email', 'fixture@example.invalid');
      run('git', 'config', 'mantine.parallelReview', 'true');
      fs.appendFileSync(path.join(cwd, '.git/info/exclude'), '\n/codex\n/opencode\n');
      fs.writeFileSync(
        path.join(cwd, 'codex'),
        `#!/bin/sh
case "$*" in
  "debug models") echo '{"models":[{"slug":"gpt-6-astra","visibility":"list"}]}' ;;
  *--uncommitted*) echo "Whole checkout" ;;
  *" -") cat ;;
  *) exit 1 ;;
esac`,
        { mode: 0o755 }
      );
      fs.writeFileSync(
        path.join(cwd, 'opencode'),
        `#!/bin/sh
if [ "$1" = models ]; then
  touch .git/discovered
  echo github-copilot/claude-sonnet-5
  echo opencode-go/kimi-k3-pro
  echo opencode-go/deepseek-v4-flash
else
  cat
  echo
  echo REVIEW_COMPLETE
fi`,
        { mode: 0o755 }
      );
      fs.mkdirSync(path.dirname(path.join(cwd, page)), { recursive: true });
      fs.writeFileSync(path.join(cwd, page), 'Staged page\n');
      run('git', 'add', page);
      fs.appendFileSync(path.join(cwd, page), 'Unstaged update\n');
      fs.mkdirSync(path.dirname(path.join(cwd, demo)), { recursive: true });
      fs.writeFileSync(path.join(cwd, demo), 'New demo\n');
    });

    it('reviews an isolated docs checkout once with Astra', () => {
      const result = review();
      expect(result).toContain('## gpt-6-astra');
      expect(result.match(/Whole checkout/g)).toHaveLength(1);
      expect(fs.existsSync(path.join(cwd, '.git/discovered'))).toBe(false);
    });

    it('sends only task docs to Astra without discovering secondary models', () => {
      fs.writeFileSync(path.join(cwd, 'other.ts'), 'Unrelated');
      const result = review('--', page, demo);
      expect(result.match(/^## /gm)).toHaveLength(1);
      expect(result).toContain('+Staged page');
      expect(result).toContain('+Unstaged update');
      expect(result).toContain('New demo');
      expect(result).not.toContain('Unrelated');
      expect(fs.existsSync(path.join(cwd, '.git/discovered'))).toBe(false);
    });

    it('sends a mixed task to all four reviewers without expanding literal paths', () => {
      fs.writeFileSync(path.join(cwd, '[id].ts'), 'Task implementation\n');
      fs.writeFileSync(path.join(cwd, 'i.ts'), 'Unrelated\n');
      run('git', 'add', '--all');
      const result = review('--', page, '[id].ts');
      expect(result.match(/\+Task implementation/g)).toHaveLength(4);
      expect(result.match(/\+Unstaged update/g)).toHaveLength(4);
      expect(result).not.toMatch(/Unrelated|New demo|Whole checkout/);
    });

    it('rejects empty or stale scopes instead of reviewing the entire checkout', () => {
      expect(() => review('--')).toThrow('Expected task files');
      expect(() => review('--', page, 'missing.ts')).toThrow('missing.ts');
    });

    it('blocks environment files only when included in the review', () => {
      fs.writeFileSync(path.join(cwd, '.env.local'), 'Unrelated');
      expect(review('--', page)).not.toContain('Unrelated');
      expect(() => review('--', page, '.env.local')).toThrow('skipped because');
      expect(() => review()).toThrow('skipped because');
    });

    it('rejects a file scope that would include unselected descendants', () => {
      run('git', 'commit', '-m', 'Add page');
      fs.unlinkSync(path.join(cwd, page));
      fs.mkdirSync(path.join(cwd, page));
      fs.writeFileSync(path.join(cwd, page, 'other.ts'), 'Unrelated');
      run('git', 'add', page);
      expect(() => review('--', page)).toThrow('unselected descendants');
    });

    it('requires both sides of a staged rename and counts the old path for routing', () => {
      fs.writeFileSync(path.join(cwd, 'AGENTS.override.md'), 'Instructions\n');
      run('git', 'add', 'AGENTS.override.md');
      run('git', 'commit', '-m', 'Add instructions');
      run('git', 'mv', 'AGENTS.override.md', 'guide.md');
      expect(() => review('--', 'guide.md')).toThrow('both sides');
      expect(review('--', 'AGENTS.override.md', 'guide.md').match(/^## /gm)).toHaveLength(4);
    });
  });

  describe('upcoming releases', () => {
    const script = path.resolve('.agents/skills/contribute/scripts/upcoming-releases.mjs');
    const list = () => run(process.execPath, script, run('git', 'rev-parse', 'master').trim());

    beforeEach(() => {
      run('git', 'init', '-b', 'master');
      run('git', 'config', 'user.name', 'Fixture');
      run('git', 'config', 'user.email', 'fixture@example.invalid');
      fs.writeFileSync(path.join(cwd, 'package.json'), '{"version":"9.9.2"}');
      run('git', 'add', 'package.json');
      run('git', 'commit', '-m', 'Base');
      run('git', 'branch', '9.11');
      fs.writeFileSync(path.join(cwd, 'package.json'), '{"version":"10.1.0"}');
    });

    it('lists only newer X.Y tips on GitHub in numeric order relative to pinned master', () => {
      const branch = (name: string, digit: string) => ({ name, commit: { sha: digit.repeat(40) } });
      const pages = [
        [branch('10.1', 'a'), branch('9.9', 'b'), branch('9.8', 'c'), branch('v11', 'd')],
        [branch('10.0', 'e'), branch('10.2.0', 'f'), branch('9.10', '1')],
      ];
      mockGitHub(`
        case "$*" in *--paginate*--slurp*repos/mantinedev/mantine/branches*) ;; *) exit 1 ;; esac
        echo '${JSON.stringify(pages)}'`);

      expect(list().trim().split('\n')).toEqual([
        `9.10\t${'1'.repeat(40)}`,
        `10.0\t${'e'.repeat(40)}`,
        `10.1\t${'a'.repeat(40)}`,
      ]);
    });

    it('distinguishes no upcoming branches from a failed lookup', () => {
      mockGitHub(`echo '[[{"name":"master"}]]'`);
      expect(list()).toBe('');
      mockGitHub('exit 1');
      expect(list).toThrow();
    });
  });

  describe('release review', () => {
    const story = 'packages/@docs/demos/src/demos/core/Button/Button.demos.story.tsx';

    beforeEach(() => {
      run('git', 'init', '-b', 'previous');
      run('git', 'config', 'user.name', 'Fixture');
      run('git', 'config', 'user.email', 'fixture@example.invalid');
      fs.mkdirSync(path.dirname(path.join(cwd, story)), { recursive: true });
      fs.writeFileSync(
        path.join(cwd, story),
        "export default { title: 'Demos/Button' };\nexport const Demo_existing = {};\n"
      );
      run('git', 'add', story);
      run('git', 'commit', '-m', 'Base');
      run('git', 'switch', '-c', 'release');
    });

    it('includes every demo in a folder when only story registrations change', () => {
      fs.appendFileSync(path.join(cwd, story), 'export const Demo_added = {};\n');
      run('git', 'commit', '-am', 'Register another demo');
      run(path.join(releaseReview, 'changed-demos.sh'), 'previous', '--port', '1', '--out', 'ids');
      expect(fs.readFileSync(path.join(cwd, 'ids'), 'utf8').trim().split('\n')).toEqual([
        'demos-button--demo-added',
        'demos-button--demo-existing',
      ]);
    });

    it('includes sibling demos sharing a stylesheet named after one demo', () => {
      const folder = path.dirname(path.join(cwd, story));
      const css = path.join(folder, 'Button.demo.existing.module.css');
      fs.writeFileSync(css, '.button { color: red; }\n');
      for (const name of ['existing', 'group']) {
        fs.writeFileSync(
          path.join(folder, `Button.demo.${name}.tsx`),
          "import './Button.demo.existing.module.css';\n"
        );
      }
      fs.appendFileSync(path.join(cwd, story), 'export const Demo_group = {};\n');
      run('git', 'add', 'packages');
      run('git', 'commit', '-m', 'Add shared stylesheet');
      fs.writeFileSync(css, '.button { color: blue; }\n');
      run('git', 'commit', '-am', 'Update button styles');

      run(path.join(releaseReview, 'changed-demos.sh'), 'HEAD~1', '--port', '1', '--out', 'ids');
      expect(fs.readFileSync(path.join(cwd, 'ids'), 'utf8')).toContain('demos-button--demo-group');
    });

    it('refuses to use uncommitted story registrations for a committed release', () => {
      fs.appendFileSync(path.join(cwd, story), 'export const Demo_added = {};\n');
      run('git', 'commit', '-am', 'Register another demo');
      fs.writeFileSync(path.join(cwd, story), 'export const Demo_local = {};\n');
      expect(() =>
        run(path.join(releaseReview, 'changed-demos.sh'), 'previous', '--port', '1', '--out', 'ids')
      ).toThrow('Uncommitted');
      expect(fs.existsSync(path.join(cwd, 'ids'))).toBe(false);
    });

    it('fails story scoping and discards stale story IDs when Storybook is unreachable', () => {
      const scope = path.resolve('.agents/skills/cycle-review/scripts/scope-from-commits.sh');
      const stories = path.join(cwd, 'scope-stories.txt');
      fs.writeFileSync(stories, 'stale--example\n');
      fs.writeFileSync(path.join(cwd, 'curl'), '#!/bin/sh\nexit 7\n', { mode: 0o755 });

      expect(() => run(scope, cwd, 'HEAD')).toThrow('Storybook not reachable');
      expect(fs.existsSync(stories)).toBe(false);
    });

    it('finds multiple demos and aliases when only their shared implementation changes', () => {
      const folder = path.dirname(path.join(cwd, story));
      const source = path.join(folder, 'Button.demo.examples.tsx');
      fs.writeFileSync(source, 'export const first = {}, second = {};\n');
      fs.writeFileSync(
        path.join(folder, 'index.ts'),
        "export { first, second as another } from './Button.demo.examples';\n"
      );
      fs.appendFileSync(
        path.join(cwd, story),
        'export const Demo_first = {};\nexport const Demo_another = {};\n'
      );
      run('git', 'add', 'packages');
      run('git', 'commit', '-m', 'Register shared demos');
      fs.appendFileSync(source, 'export const styles = {};\n');
      run('git', 'commit', '-am', 'Change the shared source');

      run(path.join(releaseReview, 'changed-demos.sh'), 'HEAD~1', '--port', '1', '--out', 'ids');
      expect(fs.readFileSync(path.join(cwd, 'ids'), 'utf8').trim().split('\n')).toEqual([
        'demos-button--demo-another',
        'demos-button--demo-first',
      ]);
    });

    it('reports docs-only releases and earlier decisions relative to the selected base', () => {
      const history = path.join(releaseReview, 'prior-decisions.sh');
      const report = () => run(history, '--base', 'previous', '--all');
      expect(report()).toBe('');
      for (const change of ['Review fix: first', 'Fix second issue found in cycle review']) {
        fs.appendFileSync(path.join(cwd, 'guide.mdx'), `${change}\n`);
        run('git', 'add', 'guide.mdx');
        run('git', 'commit', '-m', change);
      }

      const scope = run(path.join(releaseReview, 'scope.sh'), 'previous');
      expect(scope).toContain(run('git', 'rev-parse', 'HEAD').trim());
      expect(scope).toContain('Fix second issue found in cycle review');
      expect(report()).toMatch(/2\s+guide\.mdx/);
      expect(run(history, '--base', 'HEAD~1', 'guide.mdx', 'second')).toContain('[REVIEW FIX]');
      expect(run(history, '--base', 'HEAD~1', 'guide.mdx')).not.toContain('Review fix: first');
    });

    it('recognizes prior review decisions in commit bodies when checking a file', () => {
      fs.appendFileSync(path.join(cwd, story), 'export const Demo_added = {};\n');
      run('git', 'commit', '-am', 'Register another demo', '-m', 'Review fix: missing demo');
      const history = path.join(releaseReview, 'prior-decisions.sh');
      const report = run(history, '--base', 'previous', story, 'Demo_added');
      expect(report.match(/\[REVIEW FIX\] .*Register another demo/g)).toHaveLength(2);
      expect(report).not.toContain('missing demo');
    });

    it('reports page failures and continues the browser sweep after setup and cleanup errors', () => {
      const script = `
        const { sweep } = await import(process.argv[1]);
        const ids = ['open', 'close', 'working'];
        let index = 0;
        await sweep({ ids, browser: 'fixture', out: '.', tabs: 0 }, '1', async () => {
          const id = ids[index++];
          if (id === 'open') throw new Error('Page unavailable');
          return {
            goto() {},
            evaluate: () => ({ size: '200x100', controls: 0 }),
            screenshot() {},
            async close() {
              if (id === 'close') throw new Error('Page crashed');
            },
          };
        });
      `;
      expect(() =>
        run(
          process.execPath,
          '--input-type=module',
          '-e',
          script,
          path.join(releaseReview, 'sweep.mjs')
        )
      ).toThrow();
      const report = fs.readFileSync(path.join(cwd, 'fixture.md'), 'utf8');
      expect(report).toContain('3 stories, 2 with issues');
      expect(report).toContain('Page unavailable');
      expect(report).toContain('Page crashed');
      expect(report).toContain('working: OK');
    });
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
    fs.writeFileSync(prs, `123\t${head}\n456\tfork/mantine\tpatch\t${'b'.repeat(40)}\n`);
    expect(run(approveCI, '123', sha)).toContain('approved run 42');
    expect(fs.existsSync(path.join(cwd, 'approved'))).toBe(true);
  });
});
