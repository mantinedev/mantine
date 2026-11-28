import Link from 'next/link';
import { Anchor, CopyButton, Group, Text, Title, UnstyledButton } from '@mantine/core';
import { ColorSchemeControl } from '@mantinex/mantine-header';
import { ColorNavigation } from '@/components/ColorExplorer/ColorNavigation';
import { palettes, variables } from '@/components/ColorExplorer/colors';
import { PageHead } from '@/components/PageHead';
import classes from '@/components/ColorExplorer/ColorExplorer.module.css';

function Palette({ shades }: { shades: readonly string[] }) {
  return (
    <div className={classes.shades}>
      {shades.map((shade, index) => (
        <div key={index} className={classes.shade} title={shade}>
          <span className={classes.sample} style={{ backgroundColor: shade }} />
          {index}
        </div>
      ))}
    </div>
  );
}

function CopyText({ text, scheme }: { text: string; scheme?: 'light' | 'dark' }) {
  return (
    <CopyButton value={text}>
      {({ copied, copy }) => (
        <UnstyledButton
          className={scheme ? classes.value : classes.variableName}
          darkHidden={scheme === 'light'}
          lightHidden={scheme === 'dark'}
          onClick={copy}
          title={text}
          aria-label={`Copy ${text}`}
        >
          {text}
          {copied && (
            <span role="status" className={classes.copied}>
              Copied!
            </span>
          )}
        </UnstyledButton>
      )}
    </CopyButton>
  );
}

export default function ColorsPage() {
  return (
    <main className={classes.root} aria-label="Mantine colors">
      <PageHead
        title="Color explorer"
        description="Explore Mantine color palettes and color CSS variables."
      />
      <Group justify="space-between">
        <Anchor component={Link} href="/theming/colors/" size="sm" underline="never">
          Colors documentation
        </Anchor>
        <ColorSchemeControl />
      </Group>
      <div className={classes.layout}>
        <ColorNavigation />
        <div>
          {palettes.map((palette) => (
            <section
              key={palette.name}
              id={palette.name}
              aria-label={palette.name}
              className={classes.section}
            >
              <Title order={2} mb="xs">
                <a className={classes.paletteName} href={`#${palette.name}`}>
                  {palette.name}
                </a>
              </Title>
              <Palette shades={palette.shades} />
              {palette.presets.map(([name, shades]) => (
                <div key={name}>
                  <Text size="sm" fw={600} mt="sm">
                    {name}
                  </Text>
                  <Palette shades={shades} />
                </div>
              ))}
              {palette.groups.map((group) => (
                <div key={group.name} className={classes.variant}>
                  <Title order={3} className={classes.variantName}>
                    {group.name}
                  </Title>
                  {group.variables.map((name) => (
                    <div className={classes.variable} key={name}>
                      <span className={classes.chip} style={{ backgroundColor: `var(${name})` }} />
                      <div className={classes.variableText}>
                        <CopyText text={name} />
                        <CopyText text={variables.light[name]} scheme="light" />
                        <CopyText text={variables.dark[name]} scheme="dark" />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
