interface TemplatePrompt {
  value: string;
  label: string;
  prompt: string;
}

export const frameworkNames = {
  vite: 'Vite',
  next: 'Next.js',
  'react-router': 'React Router',
  'tanstack-start': 'TanStack Start',
};

export type Framework = keyof typeof frameworkNames;

const frameworkSetup = {
  vite: {
    create:
      'Create a new React + TypeScript application with npm create vite@latest my-mantine-app -- --template react-ts.',
    setup:
      'Import @mantine/core/styles.css before application styles and wrap the application root with MantineProvider.',
  },
  next: {
    create:
      'Create a new TypeScript application with create-next-app using the App Router, unless I request the Pages Router.',
    setup:
      'Detect whether the project uses the App Router, Pages Router or both. Configure MantineProvider, styles, ColorSchemeScript and mantineHtmlProps in the appropriate layouts and document. Preserve server components and add client boundaries only where needed.',
  },
  'react-router': {
    create:
      'Create a new React Router framework application with npx create-react-router@latest my-mantine-app.',
    setup:
      'Configure app/root.tsx with MantineProvider, ColorSchemeScript and mantineHtmlProps. Import Mantine styles before app/app.css, and preserve Links, Meta, Scripts and ScrollRestoration.',
  },
  'tanstack-start': {
    create:
      'Create a new React application with the TanStack Start CLI: npx @tanstack/cli@latest create --blank.',
    setup:
      'Configure src/routes/__root.tsx with MantineProvider, ColorSchemeScript and mantineHtmlProps. Import Mantine styles with the ?url suffix and add them to the root route head links before application styles. Preserve HeadContent and Scripts.',
  },
};

export function getFrameworkPrompts(framework: Framework): TemplatePrompt[] {
  const name = frameworkNames[framework];
  const { create, setup } = frameworkSetup[framework];
  const guide = `https://mantine.dev/llms/guides-${framework}.md`;
  const configure = `Install @mantine/core and @mantine/hooks. Configure PostCSS with postcss, postcss-preset-mantine and postcss-simple-vars as described in the guide. ${setup}`;
  const verify =
    'Run the available formatting, lint, type, test and build scripts. Start the dev server, verify that Mantine renders correctly without browser errors, and tell me its URL.';
  const tools = 'Use the Mantine MCP server and Mantine skills if they are installed.';

  return [
    {
      value: 'new',
      label: 'Create new project',
      prompt: `Create a new ${name} project with Mantine.

1. Read the current Mantine ${name} setup guide: ${guide}
2. ${create} Use my requested project name if I provided one.
3. Use the package manager declared by the generated project. ${configure}
4. Add a small page using Mantine components to demonstrate that the setup works.
5. ${verify}
6. Briefly explain the project structure and the scripts available in package.json.

${tools}`,
    },
    {
      value: 'existing',
      label: 'Add to existing project',
      prompt: `Add Mantine to my existing ${name} project.

1. Inspect the project structure, framework version, package manager, routing and existing styling configuration.
2. Read the current Mantine ${name} setup guide: ${guide}
3. Use the project's existing package manager. ${configure}
4. Merge the setup into the existing configuration and preserve routes, providers, styles and application behavior. Do not scaffold a new project or replace existing files wholesale.
5. Add a small Mantine example to an appropriate existing page.
6. ${verify}
7. Summarize the files changed and any follow-up steps.

${tools}`,
    },
  ];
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
    label: 'Copy Vite prompt',
    prompt: getTemplatePrompt({ framework: 'Vite', repository: 'vite-template' }),
  },
  {
    value: 'next',
    label: 'Copy Next.js prompt',
    prompt: getTemplatePrompt({ framework: 'Next.js', repository: 'next-app-template' }),
  },
  {
    value: 'existing',
    label: 'Add to existing project',
    prompt: `Add Mantine to my existing React project.

1. Identify the framework, router, package manager and existing styling setup.
2. Read https://mantine.dev/llms/getting-started.md and follow the linked guide for this framework.
3. Install @mantine/core and @mantine/hooks with the project's package manager. Configure MantineProvider, styles and PostCSS in the existing project without scaffolding a new app.
4. Preserve existing providers, routes and styles. Add a small Mantine example to verify the integration.
5. Run the project's checks and verify that the example renders in the dev server.

Use the Mantine MCP server and Mantine skills if they are installed.`,
  },
];
