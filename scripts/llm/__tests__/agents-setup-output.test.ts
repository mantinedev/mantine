/** @jest-environment node */
import fs from 'node:fs';
import path from 'node:path';
import {
  Framework,
  getFrameworkPrompts,
  templatePrompts,
} from '../../../apps/mantine.dev/src/components/AgentsSetup/prompts';

const publicPath = path.join(process.cwd(), 'apps/mantine.dev/public');
const describeCompiled = fs.existsSync(path.join(publicPath, 'llms/guides-vite.md'))
  ? describe
  : describe.skip;

const pages: { file: string; framework?: Framework }[] = [
  { file: 'getting-started' },
  { file: 'guides-vite', framework: 'vite' },
  { file: 'guides-next', framework: 'next' },
  { file: 'guides-react-router', framework: 'react-router' },
  { file: 'guides-tanstack-start', framework: 'tanstack-start' },
];

const agents = [
  ['Claude Code', 'claude plugin install mantine --marketplace mantinedev/skills'],
  ['Codex', 'codex plugin marketplace add mantinedev/skills'],
  ['GitHub Copilot', 'copilot plugin install mantine@mantine'],
  ['Qwen Code', 'qwen extensions install mantinedev/skills:mantine'],
  ['Kimi Code', 'npx skills add mantinedev/skills -g -a kimi-code-cli -y'],
];

describeCompiled('compiled agent setup (run npm run compile:llm first)', () => {
  it.each(pages)(
    'includes setup instructions and copyable prompts in $file.md',
    ({ file, framework }) => {
      const content = fs.readFileSync(path.join(publicPath, 'llms', `${file}.md`), 'utf8');
      const section = content.split('## Get started with agents\n')[1].split('\n## ')[0];
      const prompts = framework ? getFrameworkPrompts(framework) : templatePrompts;

      for (const [agent, command] of agents) {
        const instructions = section.split(`### ${agent}\n`)[1].split('\n### ')[0];
        expect(instructions).toContain(command);
        expect(instructions).toMatch(/#### 1\. (Install|Set up|Add)/);
        const step = agent === 'GitHub Copilot' || agent === 'Kimi Code' ? 3 : 2;
        expect(instructions).toContain(`#### ${step}. Set up your project`);
        for (const { prompt } of prompts) {
          expect(instructions).toContain(`\`\`\`text\n${prompt}\n\`\`\``);
        }
      }

      expect(section).not.toMatch(
        /<(AgentsSetup|Timeline|AgentPrompts)|PLACEHOLDER|props\.framework/
      );
      expect(section).toContain('https://mantine.dev/llms/guides-llms.md#mcp-server');
    }
  );

  it('shows only installation instructions in the changelog, numbering multi-step setups', () => {
    const content = fs.readFileSync(path.join(publicPath, 'llms/changelog-10-0-0.md'), 'utf8');
    const section = content.split('## AI skills and plugins\n')[1].split('\n## ')[0];
    const claude = section.split('### Claude Code\n')[1].split('\n### ')[0];
    expect(claude).toContain('claude plugin install');
    expect(claude).not.toContain('####');
    expect(section).toContain('#### 2. Set up VS Code');
    expect(section).not.toContain('Set up your project');
    expect(section).not.toContain('```text');
  });

  it('includes the agent setup sections in the complete documentation', () => {
    const content = fs.readFileSync(path.join(publicPath, 'llms-full.txt'), 'utf8');
    for (const { file } of pages) {
      const page = fs.readFileSync(path.join(publicPath, 'llms', `${file}.md`), 'utf8');
      const section = page.split('## Get started with agents\n')[1].split('\n## ')[0];
      expect(content).toContain(section);
    }
  });
});
