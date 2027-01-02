import type { ThemeExport, ThemeExportValue } from '@/preview';

const MANTINE_VERSION = 10;
const MIGRATION_GUIDE = 'https://mantine.dev/guides/9x-to-10x';
const POSTCSS_PRESET_DOCS = 'https://mantine.dev/styles/postcss-preset';

export interface AgentPromptFile {
  fileName: string;
  language: string;
  code: string;
}

export interface AgentPromptInput {
  /** Theme editor URL with all theme values */
  url: string;
  preset: { label: string; description: string } | null;
  themeExport: ThemeExport;

  /** Generated files, the same as in the code tab */
  files: AgentPromptFile[];

  /** Google Fonts families used by the theme */
  fonts: string[];

  /** Components styled in theme.module.css, empty when preset styles are not included */
  styledComponents: string[];
  packageInstructions?: string | null;
}

function isRecord(value: ThemeExportValue | undefined): value is Record<string, ThemeExportValue> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getFirstFamily(value: ThemeExportValue | undefined) {
  return typeof value === 'string'
    ? (value.split(',')[0] ?? '').trim().replace(/^['"]|['"]$/g, '')
    : null;
}

function describePrimaryShade(value: ThemeExportValue | undefined) {
  if (typeof value === 'number') {
    return `shade ${value}`;
  }

  if (isRecord(value)) {
    return `shade ${value.light} in light and ${value.dark} in dark color scheme`;
  }

  return null;
}

function getOverview({ themeExport, styledComponents }: AgentPromptInput) {
  const { theme, colors, variables } = themeExport;
  const headings = isRecord(theme.headings) ? theme.headings : {};
  const primary = typeof theme.primaryColor === 'string' ? theme.primaryColor : 'blue';
  const shade = describePrimaryShade(theme.primaryShade);
  const fonts = [
    ['body', getFirstFamily(theme.fontFamily)],
    ['headings', getFirstFamily(headings.fontFamily)],
    ['monospace', getFirstFamily(theme.fontFamilyMonospace)],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const backing = new Set(
    Object.values(colors).flatMap((value) =>
      Array.isArray(value) ? [] : [value.virtual.light, value.virtual.dark]
    )
  );
  const colorNames = Object.entries(colors)
    .filter(([name]) => !backing.has(name))
    .map(([name, value]) =>
      Array.isArray(value) ? name : `${name} (different shades in light and dark color scheme)`
    );
  const withResolver = Object.values(variables).some((section) => Object.keys(section).length > 0);

  return [
    `- Primary color: ${primary}${shade ? `, ${shade}` : ''}`,
    fonts.length > 0
      ? `- Fonts: ${fonts.map(([role, family]) => `${family} (${role})`).join(', ')}`
      : '- Fonts: Mantine default system fonts',
    typeof theme.defaultRadius === 'string' || typeof theme.defaultRadius === 'number'
      ? `- Default radius: ${theme.defaultRadius}`
      : null,
    colorNames.length > 0 ? `- Colors defined by the theme: ${colorNames.join(', ')}` : null,
    isRecord(theme.shadows) ? `- Custom shadows: ${Object.keys(theme.shadows).join(', ')}` : null,
    withResolver
      ? '- cssVariablesResolver sets CSS variables that differ between light and dark color schemes'
      : null,
    styledComponents.length > 0
      ? `- Component styles in theme.module.css: ${styledComponents.join(', ')}`
      : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function getVersionRequirements() {
  return [
    `- The theme targets Mantine ${MANTINE_VERSION}. Check the version of \`@mantine/core\` in package.json. If it is older, stop and ask the user whether to upgrade first, the migration guide is ${MIGRATION_GUIDE}.`,
    '- The application must render `MantineProvider` from `@mantine/core`. If it does not use Mantine, stop and tell the user.',
  ];
}

export function getFontsStep(fonts: string[]) {
  return fonts.length > 0
    ? `Load ${fonts.join(', ')} from Google Fonts. If the framework has its own font loader, use it and point the theme at the loaded fonts: with \`next/font/google\` in Next.js, set the \`variable\` option, add the font class names to \`<html>\` and replace the family names in the font stacks of \`theme.ts\` with these CSS variables, because Next.js renames the loaded fonts. Otherwise add the tags from \`index.html\` to the document head. Remove font imports that the new theme no longer uses.`
    : null;
}

export function getHardcodedValuesStep(values: string) {
  return `Find ${values} that application components and styles hardcode instead of taking them from the theme. List them and ask the user whether to replace them with theme values (CSS variables, theme props). Recommend replacing them. Replace only what the user approves, without changes to layout or behavior.`;
}

export const FINAL_STEPS = [
  'Run the type checker, linter and build of the project and fix errors caused by the change.',
  'Report which files you changed, any theme values you could not apply and the hardcoded values you left unchanged.',
];

const THEME_HARDCODED_VALUES =
  'colors (hex values, fixed shades for page, card, text and border colors such as `var(--mantine-color-gray-0)`, `color="blue"` where the primary color is meant), font families, radius and shadows';

export function formatSteps(steps: (string | null)[]) {
  return steps.filter(Boolean).map((step, index) => `${index + 1}. ${step}`);
}

function getFence(code: string) {
  const longest = Math.max(2, ...(code.match(/`+/g) ?? []).map((ticks) => ticks.length));
  return '`'.repeat(longest + 1);
}

export function formatFile(file: AgentPromptFile) {
  const fence = getFence(file.code);
  const language = file.language === 'scss' ? 'css' : file.language;
  return `### ${file.fileName}\n\n${fence}${language}\n${file.code.trimEnd()}\n${fence}`;
}

export function generateAgentPrompt(input: AgentPromptInput) {
  const { url, preset, files, fonts, themeExport } = input;
  const has = (name: string) => files.some((file) => file.fileName === name);
  const withResolver = Object.values(themeExport.variables).some(
    (section) => Object.keys(section).length > 0
  );
  const providerProps = withResolver ? '`theme` and `cssVariablesResolver`' : '`theme`';

  const requirements = [
    ...getVersionRequirements(),
    input.packageInstructions ? `- ${input.packageInstructions}` : null,
    has('theme.module.css')
      ? `- \`theme.module.css\` uses mixins and functions of \`postcss-preset-mantine\`. Install and configure it if the project does not have it, see ${POSTCSS_PRESET_DOCS}.`
      : null,
  ].filter(Boolean);

  const steps = formatSteps([
    'Find the component that renders `MantineProvider` and the current theme object, usually created with `createTheme` in a separate file.',
    `Save \`theme.ts\`${has('theme.module.css') ? ' and `theme.module.css`' : ''} next to that component. If the project already has a theme, replace it instead of creating a second one. A value missing from the theme below means the Mantine default, so remove existing overrides of colors, fonts, sizes, radius, spacing, shadows and other appearance values that the new theme does not set. Keep only what the application code depends on: color palettes referenced by name in components, \`other\`, and \`components\` default props that change behavior. Ask the user when unsure.`,
    `Pass ${providerProps} to \`MantineProvider\` as shown in \`App.tsx\`. Keep other props of \`MantineProvider\` (\`defaultColorScheme\`, \`colorSchemeManager\` and others) unchanged.`,
    getFontsStep(fonts),
    getHardcodedValuesStep(THEME_HARDCODED_VALUES),
    ...FINAL_STEPS,
  ]);

  return [
    '# Apply a Mantine theme',
    '',
    `Apply the Mantine theme below to this application. The theme was created in the Mantine theme editor${preset ? ` from the "${preset.label}" preset (${preset.description})` : ''}. Open ${url} to see the theme preview and to edit it.`,
    '',
    'The theme contains only values that differ from the Mantine defaults. The application should look like the preview after the change, with no other changes to its behavior or layout.',
    '',
    '## Requirements',
    '',
    ...requirements,
    '',
    '## Steps',
    '',
    ...steps,
    '',
    '## Theme overview',
    '',
    getOverview(input),
    '',
    '## Files',
    '',
    files.map(formatFile).join('\n\n'),
    '',
  ].join('\n');
}
