import { Popover } from './Popover';

export default { title: 'Popover' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Popover withArrow width={240}>
        <Popover.Target>
          <button type="button">Toggle popover</button>
        </Popover.Target>

        <Popover.Dropdown>Dropdown with arrow</Popover.Dropdown>
      </Popover>
    </div>
  );
}
