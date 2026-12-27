import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Menu } from '../Menu';
import { OverflowList } from './OverflowList';

export default { title: 'VoiceOver/OverflowList' };

const itemStyle = { width: 116, flex: 'none' };

export function Tools() {
  const [command, setCommand] = useState('None');

  return (
    <>
      <VoiceOverStart />
      <OverflowList
        role="group"
        aria-label="Project tools"
        style={{ width: 260 }}
        data={['New', 'Copy', 'Print', 'Export']}
        gap={0}
        maxVisibleItems={1}
        renderItem={(item) => (
          <button type="button" style={itemStyle} onClick={() => setCommand(item)}>
            {item}
          </button>
        )}
        renderOverflow={(items) => (
          <Menu withinPortal={false} withInitialFocusPlaceholder={false}>
            <Menu.Target>
              <button type="button" style={itemStyle}>
                More tools ({items.length})
              </button>
            </Menu.Target>
            <Menu.Dropdown>
              {items.map((item) => (
                <Menu.Item
                  key={item}
                  data-disabled={item === 'Print' || undefined}
                  onClick={() => setCommand(item)}
                >
                  {item}
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
        )}
      />
      <output aria-label="Last command">Command: {command}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

const sizes = [
  { name: 'Narrow', width: 140 },
  { name: 'Medium', width: 244 },
  { name: 'Full', width: 480 },
  { name: 'Reset', width: 124 },
];

function SizePicker({ initial }: { initial: 'Full' | 'Reset' }) {
  const [size, setSize] = useState(() => sizes.find((item) => item.name === initial)!);

  return (
    <>
      <VoiceOverStart />
      <OverflowList
        role="group"
        aria-label="Panel sizes"
        style={{ width: size.width }}
        data={sizes}
        getItemKey={(item) => item.name}
        gap={0}
        collapseFrom="start"
        renderItem={(item) => (
          <button type="button" style={itemStyle} onClick={() => setSize(item)}>
            {item.name}
          </button>
        )}
        renderOverflow={(items) => (
          <Menu withInitialFocusPlaceholder={false}>
            <Menu.Target>
              <button type="button" style={itemStyle}>
                More sizes ({items.length})
              </button>
            </Menu.Target>
            <Menu.Dropdown>
              {items.map((item) => (
                <Menu.Item key={item.name} onClick={() => setSize(item)}>
                  {item.name}
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
        )}
      />
      <output aria-label="Panel width">Size: {size.name}</output>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Sizes() {
  return <SizePicker initial="Reset" />;
}

export function Wide() {
  return <SizePicker initial="Full" />;
}

export function Tags() {
  const [loaded, setLoaded] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <button type="button" onClick={() => setLoaded(!loaded)}>
        {loaded ? 'Clear tags' : 'Load tags'}
      </button>
      <OverflowList
        role="group"
        aria-label="Tree tags"
        style={{ width: 320 }}
        data={loaded ? ['Cedar', 'Maple', 'Elm', 'Ash'] : []}
        gap={0}
        maxVisibleItems={2}
        renderItem={(item) => <span style={{ width: 80 }}>{item}</span>}
        renderOverflow={(items) => `${items.length} more tags`}
      />
      <output aria-label="Tag count">{loaded ? 'Four tags' : 'No tags'}</output>
      <input aria-label="After" readOnly />
    </>
  );
}
