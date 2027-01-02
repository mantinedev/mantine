import { execFileSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import fs from 'fs-extra';

it('renders the changelog as GitHub Markdown without rewriting code examples', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'mantine-changelog-'));
  const setup = 'apps/mantine.dev/src/components/AgentsSetup/AgentsSetupContent.mdx';
  const example =
    '```tsx\nconst control = <InlineThemeControl />;\nconst link = "[Docs](/docs)";\n```';
  const demo = 'function Demo() {\n  return <Button>Save</Button>;\n}';

  try {
    fs.copySync(setup, path.join(cwd, setup));
    fs.outputFileSync(
      path.join(cwd, 'packages/@docs/demos/src/demos/Button/Button.demo.usage.tsx'),
      demo
    );
    fs.outputFileSync(
      path.join(cwd, 'apps/mantine.dev/src/pages/changelog/10-0-0.mdx'),
      `import { Layout } from '@/layout';

export default Layout(MDX_DATA.Changelog1000);

> <SponsorButton />

<MigrationGuideButtons href="/llms/migrate.md" />

<AgentsSetupContent hideProjectPrompts />

- [x] Read the <a href="/guides">guides</a>

| Version | Status |
| --- | --- |
| 10.0 | ~~Alpha~~ |

<ExamplesButton
  label="Open example"
  link="/form/examples/LoginForm"
/>

<a href="https://themes.mantine.dev">
  <img src="/images/theme-editor.webp" alt="Theme editor" width={2560} />
</a>

<InlineThemeControl />

<Callout>
  <Demo data={ButtonDemos.usage} demoProps={{ defaultExpanded: false }} />
</Callout>

${example}`
    );

    execFileSync(
      process.execPath,
      [
        '--import',
        require.resolve('tsx'),
        path.resolve('scripts/docs/generate-changelog.ts'),
        '10-0-0',
      ],
      { cwd }
    );

    const notes = fs.readFileSync(path.join(cwd, '.changelog/10.0.0.md'), 'utf8');
    expect(notes).toContain('[Open migration guide](https://mantine.dev/llms/migrate.md)');
    expect(notes).toContain('- [x] Read the [guides](https://mantine.dev/guides)');
    expect(notes).toMatch(/\| 10\.0 +\| ~~Alpha~~ +\|/);
    expect(notes).toContain('[Open example](https://mantine.dev/form/examples/LoginForm)');
    expect(notes).toContain(
      '[![Theme editor](https://mantine.dev/images/theme-editor.webp)](https://themes.mantine.dev)'
    );
    expect(notes).toContain('### Claude Code');
    expect(notes).toMatch(/^```bash\n.+/m);
    expect(notes).toMatch(/^#### 2\. .+/m);
    expect(notes).toContain('https://mantine.dev/guides/llms/#mcp-server');
    expect(notes).toContain(
      '[Try the theme controls on mantine.dev](https://mantine.dev/changelog/10-0-0)'
    );
    expect(notes).toContain(`\`\`\`tsx\n${demo}\n\`\`\``);
    expect(notes).toContain(example);
    expect(notes.replace(example, '').replace(demo, '')).not.toMatch(
      /<\w|import \{|export default|Set up your project/
    );
  } finally {
    fs.removeSync(cwd);
  }
});
