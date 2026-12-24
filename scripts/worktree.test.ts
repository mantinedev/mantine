/** @jest-environment node */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const scripts = path.resolve('.agents/skills/worktree/scripts');
const docgen = 'apps/mantine.dev/src/.docgen';
const describeWorktree = process.platform === 'win32' ? describe.skip : describe;
let main: string;
let worktree: string;

function run(cwd: string, command: string, ...args: string[]) {
  return execFileSync(command, args, {
    cwd,
    env: { PATH: process.env.PATH, HOME: main, TMPDIR: os.tmpdir(), GIT_CONFIG_NOSYSTEM: '1' },
    encoding: 'utf8',
    stdio: 'pipe',
  }).trimEnd();
}

function commit(cwd: string, message: string) {
  run(cwd, 'git', 'add', '.');
  run(cwd, 'git', 'commit', '-m', message);
}

function exportWorktree() {
  return run(main, path.join(scripts, 'export-worktree.sh'), 'fixture');
}

describeWorktree('worktree scripts', () => {
  beforeEach(() => {
    main = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'mantine-worktree-')));
    worktree = path.join(main, '.worktrees/fixture');
    run(main, 'git', 'init', '-b', 'main');
    run(main, 'git', 'config', 'user.name', 'Fixture');
    run(main, 'git', 'config', 'user.email', 'fixture@example.invalid');
    fs.copyFileSync('.gitignore', path.join(main, '.gitignore'));
    commit(main, 'initial');
    fs.mkdirSync(path.join(main, 'packages/@mantine/core'), { recursive: true });
    fs.writeFileSync(path.join(main, 'packages/@mantine/core/index.ts'), '');
    fs.writeFileSync(path.join(main, 'same.txt'), 'base\n');
    fs.writeFileSync(path.join(main, 'other.txt'), 'base\n');
    fs.writeFileSync(path.join(main, 'lines.txt'), 'first\nmiddle\nlast\n');
    commit(main, 'base');

    const modules = path.join(main, 'node_modules');
    fs.mkdirSync(path.join(modules, '@mantine'), { recursive: true });
    fs.symlinkSync('../../packages/@mantine/core', path.join(modules, '@mantine/core'));
    fs.mkdirSync(path.join(modules, '.bin'));
    fs.symlinkSync('../@mantine/core/index.ts', path.join(modules, '.bin/fixture'));
    fs.mkdirSync(path.join(modules, 'third-party'));
    fs.mkdirSync(path.join(modules, '.cache'));
    fs.writeFileSync(path.join(modules, '.cache/owner-data'), 'keep');
    fs.mkdirSync(path.join(main, docgen), { recursive: true });
    fs.writeFileSync(path.join(main, docgen, 'fixture.json'), '{}');

    run(main, path.join(scripts, 'new-worktree.sh'), 'fixture');
  });

  afterEach(() => {
    fs.rmSync(main, { recursive: true, force: true });
  });

  it('isolates workspace packages, caches and generated docs while sharing dependencies', () => {
    const modules = path.join(worktree, 'node_modules');
    expect(run(main, 'git', 'status', '--short')).toBe('');
    expect(fs.realpathSync(path.join(modules, '@mantine/core'))).toBe(
      path.join(worktree, 'packages/@mantine/core')
    );
    expect(fs.realpathSync(path.join(modules, '.bin/fixture'))).toBe(
      path.join(worktree, 'packages/@mantine/core/index.ts')
    );
    expect(fs.realpathSync(path.join(modules, 'third-party'))).toBe(
      path.join(main, 'node_modules/third-party')
    );
    expect(fs.readdirSync(path.join(modules, '.cache'))).toEqual([]);
    expect(fs.readdirSync(path.join(modules, '.vite'))).toEqual([]);
    fs.writeFileSync(path.join(main, docgen, 'fixture.json'), 'changed');
    expect(fs.readFileSync(path.join(worktree, docgen, 'fixture.json'), 'utf8')).toBe('{}');
  });

  it('removes the worktree after exporting unstaged changes and keeps the feature branch', () => {
    fs.writeFileSync(path.join(worktree, 'same.txt'), 'feature\n');
    expect(exportWorktree).toThrow(/uncommitted changes/);
    commit(worktree, 'feature');
    exportWorktree();
    expect(run(main, 'git', 'status', '--short')).toBe(' M same.txt');
    expect(run(main, 'git', 'branch', '--show-current')).toBe('main');
    expect(run(main, 'git', 'show', 'wt/fixture:same.txt')).toBe('feature');
    expect(fs.existsSync(worktree)).toBe(false);
    expect(run(main, 'git', 'worktree', 'list', '--porcelain')).not.toContain('wt/fixture');
    expect(fs.readFileSync(path.join(main, 'node_modules/.cache/owner-data'), 'utf8')).toBe('keep');
    expect(fs.readFileSync(path.join(main, 'same.txt'), 'utf8')).toBe('feature\n');
  });

  it('removes the worktree after a successful three-way export', () => {
    fs.writeFileSync(path.join(worktree, 'lines.txt'), 'first\nmiddle\nfeature\n');
    commit(worktree, 'feature');
    fs.writeFileSync(path.join(main, 'lines.txt'), 'main\nmiddle\nlast\n');
    commit(main, 'main');
    expect(exportWorktree()).toContain('3-way apply');
    expect(fs.readFileSync(path.join(main, 'lines.txt'), 'utf8')).toBe('main\nmiddle\nfeature\n');
    expect(run(main, 'git', 'status', '--short')).toBe(' M lines.txt');
    expect(fs.existsSync(worktree)).toBe(false);
  });

  it('preserves untracked files even when git status hides them', () => {
    run(main, 'git', 'config', 'status.showUntrackedFiles', 'no');
    fs.writeFileSync(path.join(worktree, 'same.txt'), 'feature\n');
    commit(worktree, 'feature');
    fs.writeFileSync(path.join(worktree, 'draft.txt'), 'draft\n');
    expect(exportWorktree).toThrow(/uncommitted changes/);
    expect(fs.readFileSync(path.join(worktree, 'draft.txt'), 'utf8')).toBe('draft\n');
    expect(run(main, 'git', 'status', '--short')).toBe('');
  });

  it('exports to the correct nested path when Git omits diff prefixes', () => {
    run(main, 'git', 'config', 'diff.noprefix', 'true');
    const file = 'packages/@mantine/core/index.ts';
    fs.writeFileSync(path.join(worktree, file), 'feature\n');
    commit(worktree, 'feature');
    exportWorktree();
    expect(run(main, 'git', 'status', '--short')).toBe(` M ${file}`);
    expect(fs.readFileSync(path.join(main, file), 'utf8')).toBe('feature\n');
  });

  it('refuses to export over a staged change', () => {
    fs.writeFileSync(path.join(worktree, 'same.txt'), 'feature\n');
    commit(worktree, 'feature');
    fs.writeFileSync(path.join(main, 'same.txt'), 'staged\n');
    run(main, 'git', 'add', 'same.txt');
    expect(exportWorktree).toThrow(/already staged/);
    expect(fs.existsSync(worktree)).toBe(true);
    expect(run(main, 'git', 'show', ':same.txt')).toBe('staged');
    expect(fs.readFileSync(path.join(main, 'same.txt'), 'utf8')).toBe('staged\n');
  });

  it('preserves staged and unstaged edits when a feature file overlaps a staged directory', () => {
    fs.writeFileSync(path.join(worktree, 'data'), 'feature\n');
    commit(worktree, 'feature');
    fs.mkdirSync(path.join(main, 'data'));
    fs.writeFileSync(path.join(main, 'data/file'), 'staged\n');
    run(main, 'git', 'add', 'data/file');
    fs.writeFileSync(path.join(main, 'data/file'), 'unstaged\n');
    expect(exportWorktree).toThrow(/already staged/);
    expect(run(main, 'git', 'show', ':data/file')).toBe('staged');
    expect(fs.readFileSync(path.join(main, 'data/file'), 'utf8')).toBe('unstaged\n');
    expect(fs.existsSync(worktree)).toBe(true);
  });

  it('leaves conflicts and new files unstaged and preserves unrelated staged work', () => {
    fs.writeFileSync(path.join(worktree, 'same.txt'), 'feature\n');
    fs.writeFileSync(path.join(worktree, 'new.txt'), 'new\n');
    commit(worktree, 'feature');
    fs.writeFileSync(path.join(main, 'same.txt'), 'main\n');
    commit(main, 'main');
    fs.writeFileSync(path.join(main, 'other.txt'), 'staged\n');
    run(main, 'git', 'add', 'other.txt');
    const staged = run(main, 'git', 'diff', '--cached');
    expect(exportWorktree).toThrow(/3-way apply did not complete cleanly/);
    expect(fs.existsSync(worktree)).toBe(true);
    expect(run(main, 'git', 'diff', '--cached')).toBe(staged);
    expect(run(main, 'git', 'ls-files', '--unmerged')).toBe('');
    expect(fs.readFileSync(path.join(main, 'same.txt'), 'utf8')).toContain('<<<<<<<');
    expect(fs.readFileSync(path.join(main, 'new.txt'), 'utf8')).toBe('new\n');
    expect(run(main, 'git', 'status', '--short')).toContain('?? new.txt');
  });

  it('preserves local deletions when the feature changes the same file', () => {
    fs.writeFileSync(path.join(worktree, 'same.txt'), 'feature\n');
    commit(worktree, 'feature');
    fs.unlinkSync(path.join(main, 'same.txt'));
    expect(exportWorktree).toThrow();
    expect(run(main, 'git', 'status', '--short')).toBe(' D same.txt');
    expect(fs.existsSync(worktree)).toBe(true);
  });

  it.each(['file', 'directory'])('protects an ignored local %s from export', (kind) => {
    const destination = path.join(main, 'logs');
    const local = kind === 'file' ? destination : path.join(destination, 'local.txt');
    fs.mkdirSync(path.dirname(local), { recursive: true });
    fs.writeFileSync(local, 'local\n');
    fs.appendFileSync(path.join(worktree, '.gitignore'), '\n!/logs\n');
    fs.writeFileSync(path.join(worktree, 'logs'), 'feature\n');
    commit(worktree, 'track logs');
    expect(exportWorktree).toThrow(/untracked or ignored/);
    expect(fs.readFileSync(local, 'utf8')).toBe('local\n');
    expect(run(main, 'git', 'status', '--short')).toBe('');
    expect(fs.existsSync(worktree)).toBe(true);
  });

  it('refuses to bring commits from the original base into an older release', () => {
    fs.writeFileSync(path.join(worktree, 'same.txt'), 'feature\n');
    commit(worktree, 'feature');
    run(main, 'git', 'switch', '-c', 'older', 'HEAD^');
    expect(exportWorktree).toThrow(/original base/);
    expect(fs.existsSync(path.join(main, 'other.txt'))).toBe(false);
    expect(fs.existsSync(worktree)).toBe(true);
  });

  it('keeps case-only renames in the worktree on case-insensitive filesystems', () => {
    run(worktree, 'git', 'mv', 'same.txt', 'temp.txt');
    run(worktree, 'git', 'mv', 'temp.txt', 'Same.txt');
    commit(worktree, 'rename');
    run(main, 'git', 'config', 'core.ignorecase', 'true');
    expect(exportWorktree).toThrow(/case-only/);
    expect(fs.readdirSync(main)).toContain('same.txt');
    expect(fs.existsSync(worktree)).toBe(true);
  });

  it('lets a clean tracked file become a directory', () => {
    const file = path.join(worktree, 'same.txt');
    fs.unlinkSync(file);
    fs.mkdirSync(file);
    fs.writeFileSync(path.join(file, 'index.ts'), 'feature\n');
    commit(worktree, 'replace file with directory');
    exportWorktree();
    expect(fs.readFileSync(path.join(main, 'same.txt/index.ts'), 'utf8')).toBe('feature\n');
    expect(run(main, 'git', 'diff', '--cached')).toBe('');
    expect(fs.existsSync(worktree)).toBe(false);
  });

  it.each(['staged file', 'nonempty directory'])(
    'preserves the rename source when a %s blocks its destination',
    (blocker) => {
      fs.mkdirSync(path.join(worktree, 'new'));
      fs.renameSync(path.join(worktree, 'same.txt'), path.join(worktree, 'new/file'));
      commit(worktree, 'rename');
      if (blocker === 'staged file') {
        fs.writeFileSync(path.join(main, 'new'), 'staged\n');
        run(main, 'git', 'add', 'new');
      } else {
        fs.mkdirSync(path.join(main, 'new/file'), { recursive: true });
        fs.writeFileSync(path.join(main, 'new/file/draft'), 'draft\n');
      }
      fs.writeFileSync(path.join(main, 'same.txt'), 'local\n');
      const before = run(main, 'git', 'status', '--short');
      expect(exportWorktree).toThrow();
      expect(fs.readFileSync(path.join(main, 'same.txt'), 'utf8')).toBe('local\n');
      expect(run(main, 'git', 'status', '--short')).toBe(before);
      run(main, 'git', 'restore', 'same.txt');
      expect(exportWorktree).toThrow();
      expect(fs.readFileSync(path.join(main, 'same.txt'), 'utf8')).toBe('base\n');
      const file = blocker === 'staged file' ? 'new' : 'new/file/draft';
      expect(fs.readFileSync(path.join(main, file), 'utf8')).toBe(
        blocker === 'staged file' ? 'staged\n' : 'draft\n'
      );
      expect(fs.existsSync(worktree)).toBe(true);
    }
  );

  it('reports a conflict instead of applying an edit to a second identical block', () => {
    const block = 'one\ntwo\nthree\nfour\nfive\nsix\nseven\n';
    const text = `first\n${block}second\n${block}`;
    fs.writeFileSync(path.join(main, 'lines.txt'), text);
    commit(main, 'repeated blocks');
    run(worktree, 'git', 'merge', '--ff-only', 'main');
    fs.writeFileSync(path.join(worktree, 'lines.txt'), text.replace('four', 'feature'));
    commit(worktree, 'feature');
    fs.writeFileSync(path.join(main, 'lines.txt'), text.replace('four', 'main'));
    commit(main, 'main');
    expect(exportWorktree).toThrow(/3-way apply did not complete cleanly/);
    const exported = fs.readFileSync(path.join(main, 'lines.txt'), 'utf8');
    expect(exported).toContain('<<<<<<<');
    expect(exported.endsWith(`second\n${block}`)).toBe(true);
    expect(fs.existsSync(worktree)).toBe(true);
  });
});
