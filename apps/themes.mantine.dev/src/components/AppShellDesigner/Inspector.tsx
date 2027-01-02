import { useId } from 'react';
import { Group, Input, NativeSelect, Slider, Switch, Text } from '@mantine/core';
import { SidebarSection } from '../EditorSidebar/SidebarSection';
import {
  barLimits,
  type Configuration,
  getPanelMinWidth,
  labels,
  panelLimits,
  sections,
} from './configuration';

export function Dimension({
  label,
  value,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <Group justify="space-between" mb="xs">
        <Input.Label labelElement="div" id={id}>
          {label}
        </Input.Label>
        <Text size="xs" c="dimmed">
          {value} px
        </Text>
      </Group>
      <Slider
        disabled={disabled}
        thumbProps={{ 'aria-labelledby': id, 'aria-valuetext': `${value} pixels` }}
        min={min}
        max={max}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

export function Inspector({
  config,
  onChange,
}: {
  config: Configuration;
  onChange: (config: Configuration) => void;
}) {
  function update<K extends keyof Configuration>(key: K, value: Configuration[K]) {
    onChange({ ...config, [key]: value });
  }

  return (
    <>
      {sections.map((key) => {
        if (key === 'main') {
          return null;
        }
        const section = config[key];
        const disabled = !section.enabled;
        const bar = key === 'header' || key === 'footer' ? config[key] : null;
        const panel = key === 'navbar' || key === 'aside' ? config[key] : null;
        return (
          <SidebarSection
            key={key}
            title={labels[key]}
            action={
              <Switch
                aria-label={`Include ${key}`}
                checked={section.enabled}
                onChange={(event) =>
                  update(key, { ...section, enabled: event.currentTarget.checked })
                }
              />
            }
          >
            {bar && (
              <>
                <Dimension
                  label={`${labels[key]} height`}
                  value={bar.height}
                  disabled={disabled}
                  {...barLimits}
                  onChange={(height) => update(key, { ...bar, height })}
                />
                {key === 'header' && (
                  <>
                    <NativeSelect
                      label="Headroom"
                      disabled={disabled}
                      value={config.headroom}
                      data={[
                        { value: 'off', label: 'Off' },
                        { value: 'gradual', label: 'Gradually reveal on scroll' },
                        { value: 'snap', label: 'Snap on scroll' },
                      ]}
                      onChange={(event) =>
                        update('headroom', event.currentTarget.value as Configuration['headroom'])
                      }
                    />
                    <Dimension
                      label="Start hiding after"
                      min={0}
                      max={600}
                      value={config.fixedAt}
                      disabled={disabled || config.headroom === 'off'}
                      onChange={(value) => update('fixedAt', value)}
                    />
                  </>
                )}
                <Switch
                  label="Collapsed"
                  disabled={disabled || (key === 'header' && config.headroom !== 'off')}
                  checked={bar.collapsed}
                  onChange={(event) =>
                    update(key, { ...bar, collapsed: event.currentTarget.checked })
                  }
                />
              </>
            )}
            {panel && (
              <>
                <Dimension
                  label={
                    key === 'navbar' && config.rail ? 'Expanded width' : `${labels[key]} width`
                  }
                  disabled={disabled}
                  value={panel.width}
                  {...panelLimits}
                  min={getPanelMinWidth(config, key === 'navbar' && config.rail)}
                  onChange={(width) => update(key, { ...panel, width })}
                />
                {key === 'navbar' && (
                  <>
                    <Switch
                      label="Expandable desktop rail"
                      disabled={disabled}
                      checked={config.rail}
                      onChange={(event) =>
                        onChange({
                          ...config,
                          rail: event.currentTarget.checked,
                          navbar: {
                            ...config.navbar,
                            width: Math.max(config.railWidth + 1, config.navbar.width),
                          },
                        })
                      }
                    />
                    {config.rail && (
                      <Dimension
                        label="Rail width"
                        disabled={disabled}
                        min={56}
                        max={Math.min(128, panel.width - 1)}
                        value={config.railWidth}
                        onChange={(value) => update('railWidth', value)}
                      />
                    )}
                  </>
                )}
                <NativeSelect
                  label="Mobile breakpoint"
                  disabled={disabled}
                  value={panel.breakpoint}
                  data={['xs', 'sm', 'md', 'lg', 'xl']}
                  onChange={(event) =>
                    update(key, {
                      ...panel,
                      breakpoint: event.currentTarget.value as typeof panel.breakpoint,
                    })
                  }
                />
                {(['desktop', 'mobile'] as const).map((device) => (
                  <Switch
                    key={device}
                    label={`Collapsed on ${device}`}
                    disabled={disabled}
                    checked={panel.collapsed[device]}
                    onChange={(event) =>
                      update(key, {
                        ...panel,
                        collapsed: {
                          ...panel.collapsed,
                          [device]: event.currentTarget.checked,
                        },
                      })
                    }
                  />
                ))}
              </>
            )}
          </SidebarSection>
        );
      })}
    </>
  );
}
