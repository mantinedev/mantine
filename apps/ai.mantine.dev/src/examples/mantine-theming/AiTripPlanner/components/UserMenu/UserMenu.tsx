import {
  IconLogout,
  IconMoon,
  IconSelector,
  IconSettings,
  IconSparkles,
  IconSun,
} from '@tabler/icons-react';
import {
  Avatar,
  Badge,
  Group,
  Input,
  Kbd,
  Menu,
  SegmentedControl,
  Stack,
  Text,
  Tooltip,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
  useModal,
  type MantineColorScheme,
} from '@mantine/core';
import { useOs } from '@mantine/hooks';
import { addDays, formatLongDay } from '../../data/dates';
import { user } from '../../data/mock';
import type { ModelChoice } from '../../data/types';
import { useAtlas } from '../../state/atlas-context';
import classes from './UserMenu.module.css';

const renewsOn = addDays(new Date(), 17);

function SettingsContent() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const { model, setModel } = useAtlas();

  return (
    <Stack gap="lg">
      <div>
        <Input.Label labelElement="div">Color scheme</Input.Label>
        <SegmentedControl
          fullWidth
          value={colorScheme}
          onChange={(value) => setColorScheme(value as MantineColorScheme)}
          data={[
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
            { value: 'auto', label: 'System' },
          ]}
        />
      </div>
      <div>
        <Input.Label labelElement="div">Default answers</Input.Label>
        <SegmentedControl
          fullWidth
          value={model}
          onChange={(value) => setModel(value as ModelChoice)}
          data={[
            { value: 'fast', label: 'Fast' },
            { value: 'thorough', label: 'Thorough' },
          ]}
        />
      </div>
    </Stack>
  );
}

function PlanContent() {
  return (
    <Stack gap="xs">
      <Group gap="xs">
        <Text className={classes.planName}>{user.plan}</Text>
        <Badge color="coral" autoContrast>
          Active
        </Badge>
      </Group>
      <Text>Unlimited trips, Thorough answers and live flight and hotel prices.</Text>
      <Text size="sm">€8 a month, renews on {formatLongDay(renewsOn)}.</Text>
    </Stack>
  );
}

export function UserMenu({ collapsed }: { collapsed: boolean }) {
  const { toggleColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme('light');
  const os = useOs();
  const settings = useModal({ title: 'Settings' });
  const plan = useModal({ title: 'Your plan' });
  const shortcut = os === 'macos' || os === 'ios' ? '⌘ J' : 'Ctrl J';
  const isDark = computed === 'dark';

  const avatar = <Avatar name={user.name} color="initials" alt={user.name} />;

  return (
    <Menu position={collapsed ? 'right-end' : 'top-start'} width={260}>
      <Menu.Target>
        {collapsed ? (
          <Tooltip label="Account" position="right">
            <UnstyledButton className={classes.avatarButton} aria-label="Account menu">
              {avatar}
            </UnstyledButton>
          </Tooltip>
        ) : (
          <UnstyledButton className={classes.user} aria-label="Account menu">
            {avatar}
            <div className={classes.texts}>
              <Text size="sm" className={classes.name} truncate>
                {user.name}
              </Text>
              <Text size="xs" truncate>
                {user.plan}
              </Text>
            </div>
            <IconSelector size={16} className={classes.chevron} />
          </UnstyledButton>
        )}
      </Menu.Target>

      <Menu.Dropdown>
        <div className={classes.menuHeader}>
          <Text size="sm" className={classes.name} truncate>
            {user.name}
          </Text>
          <Text size="xs" truncate>
            {user.email}
          </Text>
        </div>
        <Menu.Divider />
        <Menu.Item
          leftSection={<IconSparkles size={16} />}
          rightSection={
            <Badge size="sm" color="coral" autoContrast>
              Plus
            </Badge>
          }
          onClick={() => plan.open({ children: <PlanContent /> })}
        >
          Plan
        </Menu.Item>
        <Menu.Item
          leftSection={<IconSettings size={16} />}
          onClick={() => settings.open({ children: <SettingsContent /> })}
        >
          Settings
        </Menu.Item>
        <Menu.Item
          leftSection={isDark ? <IconSun size={16} /> : <IconMoon size={16} />}
          rightSection={<Kbd size="xs">{shortcut}</Kbd>}
          onClick={toggleColorScheme}
          closeMenuOnClick={false}
        >
          {isDark ? 'Light mode' : 'Dark mode'}
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item leftSection={<IconLogout size={16} />}>Log out</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
