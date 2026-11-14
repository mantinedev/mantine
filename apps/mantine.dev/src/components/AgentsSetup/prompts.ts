interface TemplatePrompt {
  value: string;
  framework: string;
  label: string;
  prompt: string;
}

function getTemplatePrompt({ framework, repository }: { framework: string; repository: string }) {
  return `Create a new React project with Mantine from the official ${framework} template.

1. Clone https://github.com/mantinedev/${repository} into a new folder named my-mantine-app (use a different name if I gave one). Remove the cloned .git folder and run git init to start a fresh history.
2. The template uses yarn 4, pinned in the packageManager field of package.json. If yarn is not available, run corepack enable first. Then run yarn install.
3. Run yarn test (formatting, lint, type and unit tests) and fix anything that fails.
4. Start the dev server with yarn dev, check that the page loads without errors and tell me its URL.
5. Briefly explain the project structure: where the theme, pages and tests are, and which package.json scripts are available.

Use the Mantine MCP server and Mantine skills if they are installed.`;
}

export const templatePrompts: TemplatePrompt[] = [
  {
    value: 'vite',
    framework: 'Vite',
    label: 'Copy Vite prompt',
    prompt: getTemplatePrompt({ framework: 'Vite', repository: 'vite-template' }),
  },
  {
    value: 'next',
    framework: 'Next.js',
    label: 'Copy Next.js prompt',
    prompt: getTemplatePrompt({ framework: 'Next.js', repository: 'next-app-template' }),
  },
];
