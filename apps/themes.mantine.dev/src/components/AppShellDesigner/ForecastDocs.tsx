import {
  IconBook,
  IconBraces,
  IconCode,
  IconListDetails,
  IconTerminal2,
} from '@tabler/icons-react';
import { CodeHighlightAdapterProvider } from '@mantine/code-highlight';
import { Code, NavLink, Stack, Text, Title, Tooltip } from '@mantine/core';
import { useClipboard } from '@mantine/hooks';
import { ExampleRequest, ResponseSample } from '@/presets/tern/CodeSamples';
import { EndpointBar } from '@/presets/tern/EndpointBar';
import { ternHighlightAdapter } from '@/presets/tern/highlight-adapter';
import { ParamsTable } from '@/presets/tern/ParamsTable';
import classes from './DocsPreview.module.css';

const topics = [
  { id: 'overview', label: 'Overview', icon: IconBook },
  { id: 'request', label: 'Request', icon: IconTerminal2 },
  { id: 'parameters', label: 'Query parameters', icon: IconListDetails },
  { id: 'examples', label: 'Example request', icon: IconCode },
  { id: 'response', label: 'Response', icon: IconBraces },
] as const;

export function DocsNavigation({
  compact,
  active,
  onNavigate,
}: {
  compact: boolean;
  active: string | undefined;
  onNavigate: () => void;
}) {
  return (
    <Stack gap={4}>
      {topics.map(({ id, label, icon: Icon }) => (
        <Tooltip key={id} label={label} position="right" disabled={!compact}>
          <NavLink
            component="button"
            variant="filled"
            classNames={{ root: classes.link, body: classes.navLabel, section: classes.navIcon }}
            noWrap
            active={id === active}
            aria-current={id === active ? 'location' : undefined}
            label={label}
            leftSection={<Icon size={20} />}
            onClick={() => {
              onNavigate();
              document.getElementById(id)?.scrollIntoView();
            }}
          />
        </Tooltip>
      ))}
    </Stack>
  );
}

export function ForecastDocs() {
  const clipboard = useClipboard();
  const content = {
    overview: (
      <Text size="lg">
        Get temperature, rain, wind and soil conditions for any point on land, hour by hour, up to
        ten days ahead.
      </Text>
    ),
    request: (
      <div>
        <Text>
          Send a <Code>GET</Code> request with the forecast coordinates and your API key in the{' '}
          <Code>Authorization</Code> header.
        </Text>
        <EndpointBar onCopy={clipboard.copy} />
      </div>
    ),
    parameters: <ParamsTable />,
    examples: <ExampleRequest onCopy={clipboard.copy} />,
    response: <ResponseSample onCopy={clipboard.copy} />,
  };
  return (
    <CodeHighlightAdapterProvider adapter={ternHighlightAdapter}>
      <Stack className={classes.article} gap="xl">
        {topics.map(({ id, label }) => (
          <section className={classes.section} id={id} key={id} data-doc-section>
            <Title order={id === 'overview' ? 1 : 2} mb="xs">
              {id === 'overview' ? 'Hourly forecasts' : label}
            </Title>
            {content[id]}
          </section>
        ))}
        <Text role="status" size="sm">
          {clipboard.error
            ? 'Select the text to copy it manually.'
            : clipboard.copied
              ? 'Copied to clipboard'
              : ''}
        </Text>
      </Stack>
    </CodeHighlightAdapterProvider>
  );
}
