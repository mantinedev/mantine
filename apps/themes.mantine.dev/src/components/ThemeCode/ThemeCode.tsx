'use client';

import { useEffect, useMemo, useState } from 'react';
import { IconDownload } from '@tabler/icons-react';
import { CodeHighlightTabs, type CodeHighlightTabsCode } from '@mantine/code-highlight';
import {
  Alert,
  Anchor,
  Button,
  DownloadTrigger,
  List,
  ScrollArea,
  Switch,
  Text,
} from '@mantine/core';
import { getCodeFileIcon } from '@mantinex/dev-icons';
import { useEditorParams } from '@/hooks/use-editor-params';
import { presets } from '@/presets';
import { loadPresetSource, type PresetSource } from '@/presets/load-source';
import { type GoogleFont, loadGoogleFonts, type ThemeExport } from '@/preview';
import { AgentPrompt } from '../AgentPrompt';
import { generateAgentPrompt } from './agent-prompt';
import {
  generateAppCode,
  generateFontsCode,
  generateThemeCode,
  getExportFonts,
  getPackageInstructions,
  getStylePackages,
  hasPresetStyles,
  hasVariables,
} from './generate-code';
import { createZip } from './zip';
import classes from './ThemeCode.module.css';

const SOURCE_URL =
  'https://github.com/mantinedev/mantine/tree/master/apps/themes.mantine.dev/src/presets';

export interface ThemeExportState {
  presetId: string;
  overridesKey: string;
  value: ThemeExport | null;
}

function useExportResources(presetId: string) {
  const [state, setState] = useState<{
    presetId: string;
    resources: { catalog: GoogleFont[]; source: PresetSource } | null;
  } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([loadGoogleFonts(), loadPresetSource(presetId)]).then(
      ([catalog, source]) => active && setState({ presetId, resources: { catalog, source } }),
      () => active && setState({ presetId, resources: null })
    );
    return () => {
      active = false;
    };
  }, [presetId]);

  return state?.presetId === presetId ? state : null;
}

function listComponents(components: string[]) {
  const shown = components.slice(0, 4).join(', ');
  return components.length > 4 ? `${shown} and ${components.length - 4} more` : shown;
}

interface ThemeCodeProps {
  exportState: ThemeExportState | null;
}

export function ThemeCode({ exportState }: ThemeCodeProps) {
  const { presetId, overrides } = useEditorParams();
  const currentExport =
    exportState?.presetId === presetId && exportState.overridesKey === JSON.stringify(overrides)
      ? exportState
      : null;
  const themeExport = currentExport?.value;
  const [includeStyles, setIncludeStyles] = useState(true);
  const state = useExportResources(presetId);
  const resources = state?.resources;
  const failed = state?.resources === null || currentExport?.value === null;
  const source = resources?.source ?? null;
  const presetStyles = hasPresetStyles(source);
  const includedSource = presetStyles && includeStyles ? source : null;

  const fonts = useMemo(
    () =>
      themeExport && resources
        ? getExportFonts(themeExport, resources.catalog, resources.source.fontRequests, [
            overrides.font,
            overrides.headingsFont,
            overrides.monoFont,
          ])
        : [],
    [themeExport, resources, overrides.font, overrides.headingsFont, overrides.monoFont]
  );
  const packageInstructions = getPackageInstructions(getStylePackages(includedSource));

  const files = useMemo<CodeHighlightTabsCode[]>(() => {
    if (!themeExport || !resources) {
      return [];
    }

    const fontsCode = generateFontsCode(fonts);
    return [
      {
        fileName: 'theme.ts',
        language: 'tsx',
        code: generateThemeCode(themeExport, includedSource),
      },
      ...(includedSource?.css
        ? [{ fileName: 'theme.module.css', language: 'scss', code: includedSource.css }]
        : []),
      { fileName: 'App.tsx', language: 'tsx', code: generateAppCode(themeExport, includedSource) },
      ...(fontsCode ? [{ fileName: 'index.html', language: 'html', code: fontsCode }] : []),
    ];
  }, [themeExport, fonts, includedSource, resources]);

  const withResolver = themeExport ? hasVariables(themeExport) : false;
  const components = themeExport?.components ?? [];
  const getPrompt = () =>
    themeExport
      ? generateAgentPrompt({
          url: window.location.href,
          preset: presets.find((preset) => preset.id === presetId) ?? null,
          themeExport,
          files: files.map((file) => ({
            fileName: file.fileName!,
            language: file.language ?? 'tsx',
            code: file.code,
          })),
          fonts: fonts.map((font) => font.family),
          styledComponents: includedSource ? components : [],
          packageInstructions,
        })
      : '';

  return (
    <ScrollArea className={classes.root} scrollbarSize={4}>
      <div className={classes.content}>
        {failed ? (
          <Alert color="red" title="Could not load theme export">
            Check your connection and reload the page to load the preset and its fonts.
            <Button
              variant="default"
              size="compact-sm"
              ml="xs"
              onClick={() => window.location.reload()}
            >
              Reload page
            </Button>
          </Alert>
        ) : (
          files.length === 0 && (
            <Text size="sm" role="status">
              Preparing theme files…
            </Text>
          )
        )}
        <AgentPrompt
          description="Copy a prompt with all theme values and paste it into your coding agent, for example Claude Code or Codex. The agent adds this theme to your application."
          getPrompt={getPrompt}
          disabled={files.length === 0}
        />

        <Text size="sm" className={classes.stepTitle}>
          Or apply it manually
        </Text>

        <List type="ordered" spacing="sm" size="sm" className={classes.list}>
          {packageInstructions && <List.Item>{packageInstructions}</List.Item>}
          {fonts.length > 0 && (
            <List.Item>
              <Text size="sm" className={classes.stepTitle}>
                Load the fonts
              </Text>
              <Text size="sm">
                Add the tags from <span className={classes.file}>index.html</span> to the head of
                your page, or load {fonts.map((font) => font.family).join(' and ')} with your
                framework.
              </Text>
            </List.Item>
          )}
          <List.Item>
            <Text size="sm" className={classes.stepTitle}>
              Create the theme
            </Text>
            <Text size="sm">
              Save <span className={classes.file}>theme.ts</span>
              {includedSource?.css ? (
                <>
                  {' '}
                  and <span className={classes.file}>theme.module.css</span>
                </>
              ) : null}{' '}
              next to your root component. The theme only contains the values that differ from the
              Mantine defaults.
            </Text>
          </List.Item>
          <List.Item>
            <Text size="sm" className={classes.stepTitle}>
              Pass it to MantineProvider
            </Text>
            <Text size="sm">
              {withResolver
                ? 'Pass both theme and cssVariablesResolver, as shown in App.tsx. The resolver sets the color scheme dependent variables that the theme object cannot express.'
                : 'Pass the theme to MantineProvider, as shown in App.tsx.'}
            </Text>
          </List.Item>
        </List>

        {presetStyles && (
          <Switch
            checked={includeStyles}
            onChange={(event) => setIncludeStyles(event.currentTarget.checked)}
            label="Include preset component styles"
            description={`${components.length} components (${listComponents(components)}) styled with theme.module.css`}
            classNames={{ label: classes.switchLabel }}
          />
        )}

        <Text size="sm">
          The full source code of this preset, including the page itself, is available{' '}
          <Anchor href={`${SOURCE_URL}/${presetId}`} target="_blank" size="sm">
            on GitHub
          </Anchor>
          .
        </Text>

        <Text size="sm">
          All theme changes are stored in the URL of this page. Copy the URL to share the theme or
          to continue editing it later on another device.
        </Text>

        <DownloadTrigger
          data={() =>
            createZip(files.map((file) => ({ name: file.fileName!, content: file.code })))
          }
          fileName={`${presetId}-theme.zip`}
        >
          {({ download }) => (
            <Button
              color="monochrome"
              className={classes.download}
              leftSection={<IconDownload size={18} />}
              onClick={download}
              disabled={files.length === 0}
            >
              Download zip
            </Button>
          )}
        </DownloadTrigger>
      </div>

      {files.length > 0 && (
        <CodeHighlightTabs
          code={files}
          getFileIcon={getCodeFileIcon}
          defaultExpanded
          withExpandButton={false}
          className={classes.code}
        />
      )}
    </ScrollArea>
  );
}
