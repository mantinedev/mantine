import { CodeHighlightTabs } from '@mantine/code-highlight';
import { ScrollArea, Stack, Text } from '@mantine/core';
import { getCodeFileIcon } from '@mantinex/dev-icons';
import { AgentPrompt } from '../AgentPrompt';
import { type Configuration, getLayoutCode } from './configuration';

const usage = `import { Layout } from './Layout';

export default function App() {
  return (
    <Layout>
      <h1>Hourly forecasts</h1>
    </Layout>
  );
}`;

export function LayoutCode({ config }: { config: Configuration }) {
  const code = getLayoutCode(config);
  return (
    <ScrollArea h="100%" type="auto" scrollbarSize={4}>
      <Stack p="md" gap="sm">
        <AgentPrompt
          description="Copy this layout and instructions for integrating it into your application."
          getPrompt={() =>
            `Apply the following Mantine AppShell layout to my existing application. Find the existing layout or route wrapper and adapt it to this example. Keep my routes, navigation links, content, theme, and providers. Use my existing components in the matching regions rather than copying demo content. Preserve the section dimensions, padding, breakpoints, initial collapse states, and interactions shown below. Verify the layout on both sides of each configured breakpoint.\n\nLayout.tsx\n\`\`\`tsx\n${code}\n\`\`\``
          }
        />
        <Text size="sm" fw={600}>
          Or apply it manually
        </Text>
        <Text size="sm">
          Place Layout inside your MantineProvider and pass your page content as children.
        </Text>
      </Stack>
      <CodeHighlightTabs
        code={[
          { fileName: 'Layout.tsx', language: 'tsx', code },
          { fileName: 'App.tsx', language: 'tsx', code: usage },
        ]}
        getFileIcon={getCodeFileIcon}
        defaultExpanded
        withExpandButton={false}
      />
    </ScrollArea>
  );
}
