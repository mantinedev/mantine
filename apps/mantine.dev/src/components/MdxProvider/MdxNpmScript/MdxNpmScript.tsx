import { Group, Tabs } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import { NpmIcon, PnpmIcon, YarnIcon } from '@mantinex/dev-icons';
import { MdxCodeHighlight } from '../MdxPre/MdxPre';
import classes from './MdxNpmScript.module.css';

interface MdxNpmScriptProps {
  yarnScript: string;
  npmScript: string;
  pnpmScript: string;
}

export function MdxNpmScript({ yarnScript, npmScript, pnpmScript }: MdxNpmScriptProps) {
  const [tab, setTab] = useLocalStorage({
    key: 'script-tab-value',
    defaultValue: 'yarn',
  });

  return (
    <Tabs value={tab} onChange={(val) => setTab(val!)} variant="pills" classNames={classes}>
      <Tabs.List>
        <Tabs.Tab value="yarn">
          <Group gap={5}>
            <YarnIcon className={classes.icon} size={16} />
            <span>yarn</span>
          </Group>
        </Tabs.Tab>
        <Tabs.Tab value="npm">
          <Group gap={5}>
            <NpmIcon className={classes.icon} size={16} />
            <span>npm</span>
          </Group>
        </Tabs.Tab>
        <Tabs.Tab value="pnpm">
          <Group gap={5}>
            <PnpmIcon className={classes.icon} size={16} />
            <span>pnpm</span>
          </Group>
        </Tabs.Tab>
      </Tabs.List>

      <Tabs.Panel value="yarn">
        <MdxCodeHighlight
          className={classes.code}
          code={yarnScript}
          language="bash"
          data-without-radius
        />
      </Tabs.Panel>

      <Tabs.Panel value="npm">
        <MdxCodeHighlight className={classes.code} code={npmScript} language="bash" />
      </Tabs.Panel>

      <Tabs.Panel value="pnpm">
        <MdxCodeHighlight className={classes.code} code={pnpmScript} language="bash" />
      </Tabs.Panel>
    </Tabs>
  );
}
