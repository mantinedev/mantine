'use client';

import {
  Anchor,
  Blockquote,
  Code,
  Group,
  Kbd,
  List,
  Mark,
  Table,
  Text,
  Title,
} from '@mantine/core';
import { HEADING_KEYS, SIZE_KEYS, type SizeKey, type TypographyState } from './params';
import classes from './TypographyEditor.module.css';

const PARAGRAPHS: Record<SizeKey, string> = {
  xs: 'Small print carries the details the main text leaves out: captions under images, notes below a form field, the date and author of a post. It has to stay legible at a glance, so it often wants a little more line height than its size suggests, and it should never be the only place where important information lives.',
  sm: 'Interfaces lean on the small size more than on any other. Table cells, menu items, input descriptions and sidebar links sit one step below the body text, which lets dense screens fit more content. When this size is too tight, every list and form in the application looks busy at once.',
  md: 'The body size is the anchor of the scale. Paragraphs in articles, messages and documentation use it, and every other value is measured against it. A good body size disappears while you read, and the reader thinks about the words instead of the letters.',
  lg: 'One step above the body, the large size suits lead paragraphs and introductions: text that needs more presence without becoming a heading. It fits the first paragraph of a long article, where the reader decides whether to keep going.',
  xl: 'The largest text size sits between body text and headings. Use it for pull quotes, short summaries and hero descriptions, where a sentence or two should be read first and remembered.',
};

const HEADING_TEXT = 'Good type lets the reader forget about the letters';
const WEIGHTS_TEXT = 'Sphinx of black quartz, judge my vow 0123456789';

const LISTS: { size: SizeKey; ordered: boolean; items: string[] }[] = [
  {
    size: 'sm',
    ordered: false,
    items: ['Set the body size first', 'Match line height to the measure', 'Check both schemes'],
  },
  {
    size: 'md',
    ordered: true,
    items: ['Choose a typeface', 'Build a heading scale from a ratio', 'Test with real content'],
  },
  {
    size: 'lg',
    ordered: false,
    items: ['Load only the weights you use', 'Preconnect to the font host'],
  },
];

const TYPEFACES = [
  ['Inter', 'Sans serif', 'Interfaces, dashboards'],
  ['Source Serif 4', 'Serif', 'Articles, long reads'],
  ['Literata', 'Serif', 'Books, reading apps'],
  ['IBM Plex Mono', 'Monospace', 'Code, tabular data'],
];

const CODE_SAMPLE = `import { createTheme } from '@mantine/core';

export const theme = createTheme({
  fontFamily: 'Inter, sans-serif',
  fontFamilyMonospace: 'IBM Plex Mono, monospace',
});`;

function formatLine(...values: (number | string)[]) {
  return values.join(' · ');
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function Section({ title, children }: SectionProps) {
  return (
    <section>
      <h2 className={classes.specimenTitle}>{title}</h2>
      {children}
    </section>
  );
}

interface RowProps {
  label: string;
  value?: string;
  children: React.ReactNode;
}

function Row({ label, value, children }: RowProps) {
  return (
    <div className={classes.specimenRow}>
      <div className={classes.specimenMeta}>
        <div className={classes.specimenKey}>{label}</div>
        {value && <div className={classes.specimenValue}>{value}</div>}
      </div>
      <div className={classes.specimenSample}>{children}</div>
    </div>
  );
}

interface SpecimenProps {
  state: TypographyState;
}

export function Specimen({ state }: SpecimenProps) {
  return (
    <div className={classes.specimen}>
      <Section title="Headings">
        {HEADING_KEYS.map((key, index) => {
          const heading = state.headings[key];
          return (
            <Row
              key={key}
              label={key}
              value={formatLine(
                `${heading.size}px`,
                heading.lineHeight,
                heading.weight ?? state.headingsWeight
              )}
            >
              <Title order={(index + 1) as 1 | 2 | 3 | 4 | 5 | 6}>{HEADING_TEXT}</Title>
            </Row>
          );
        })}
      </Section>

      <Section title="Text">
        {SIZE_KEYS.map((key) => (
          <Row
            key={key}
            label={key}
            value={formatLine(`${state.fontSizes[key]}px`, state.lineHeights[key])}
          >
            <Text size={key}>{PARAGRAPHS[key]}</Text>
          </Row>
        ))}
      </Section>

      <Section title="Font weights">
        {(['regular', 'medium', 'bold'] as const).map((key) => (
          <Row key={key} label={key} value={String(state.weights[key])}>
            <Text fw={`var(--mantine-font-weight-${key})`}>{WEIGHTS_TEXT}</Text>
          </Row>
        ))}
      </Section>

      <Section title="Inline elements">
        {SIZE_KEYS.map((key) => (
          <Row key={key} label={key}>
            <Text size={key}>
              Press <Kbd size={key}>Ctrl</Kbd> + <Kbd size={key}>K</Kbd>, type <Code>useForm</Code>{' '}
              and open the{' '}
              <Anchor href="https://mantine.dev" target="_blank" rel="noreferrer" inherit>
                first result
              </Anchor>
              : it covers{' '}
              <Text component="strong" inherit fw="var(--mantine-font-weight-bold)">
                validation
              </Text>
              ,{' '}
              <Text component="em" inherit fs="italic">
                nested fields
              </Text>{' '}
              and <Mark>async submit</Mark>.
            </Text>
          </Row>
        ))}
      </Section>

      <Section title="Lists">
        {LISTS.map((list) => (
          <Row key={list.size} label={list.size} value={list.ordered ? 'ordered' : 'unordered'}>
            <List size={list.size} type={list.ordered ? 'ordered' : 'unordered'}>
              {list.items.map((item) => (
                <List.Item key={item}>{item}</List.Item>
              ))}
            </List>
          </Row>
        ))}
      </Section>

      <Section title="Other elements">
        <Row label="blockquote">
          <Blockquote cite="Robert Bringhurst, The Elements of Typographic Style">
            Typography exists to honor content.
          </Blockquote>
        </Row>

        <Row label="table">
          <Table.ScrollContainer minWidth={360}>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Typeface</Table.Th>
                  <Table.Th>Classification</Table.Th>
                  <Table.Th>Good for</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {TYPEFACES.map((row) => (
                  <Table.Tr key={row[0]}>
                    {row.map((cell) => (
                      <Table.Td key={cell}>{cell}</Table.Td>
                    ))}
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Row>

        <Row label="code">
          <Code block>{CODE_SAMPLE}</Code>
        </Row>

        <Row label="kbd">
          <Group gap="xs" align="center">
            {SIZE_KEYS.map((key) => (
              <Kbd key={key} size={key}>
                {key}
              </Kbd>
            ))}
          </Group>
        </Row>
      </Section>
    </div>
  );
}
