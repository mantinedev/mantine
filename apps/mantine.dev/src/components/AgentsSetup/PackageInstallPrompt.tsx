import { IconCheck, IconSparkles } from '@tabler/icons-react';
import { Button, Code, CopyButton } from '@mantine/core';
import { CopyLabel } from '../CopyLabel/CopyLabel';
import classes from './PackageInstallPrompt.module.css';

interface PackageInstallPromptProps {
  pkg: string;
  dependencies?: string;
  styles?: string[];
  instructions?: string;
}

export function PackageInstallPrompt({
  pkg,
  dependencies,
  styles = [pkg],
  instructions,
}: PackageInstallPromptProps) {
  const packages = [`@mantine/${pkg}`, dependencies].filter(Boolean).join(' ');
  const imports = ['core', ...styles].map((name) => `import '@mantine/${name}/styles.css';`);
  const prompt = `Set up @mantine/${pkg} in my project.

1. Check the project's package manager and existing Mantine version. If Mantine is not set up yet, install @mantine/core and @mantine/hooks and wrap the app with MantineProvider.
2. Run npm install ${packages} or the equivalent command for the project's package manager. Choose compatible package versions.
3. At the application root, ensure these styles are imported once, in this order, before application styles:

${imports.join('\n')}

${instructions ? `${instructions}\n\n` : ''}Run the project's build to verify the setup.`;

  return (
    <>
      <Code block className={classes.prompt} px="md" mb="md">
        {prompt}
      </Code>
      <CopyButton value={prompt}>
        {({ copied, copy }) => (
          <Button
            variant="default"
            size="lg"
            onClick={copy}
            classNames={{ section: classes.icon }}
            leftSection={copied ? <IconCheck size={22} /> : <IconSparkles size={22} />}
          >
            <CopyLabel copied={copied}>Copy prompt</CopyLabel>
          </Button>
        )}
      </CopyButton>
    </>
  );
}
