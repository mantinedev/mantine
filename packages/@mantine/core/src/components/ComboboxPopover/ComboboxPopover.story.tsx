import { Button } from '../Button';
import { ComboboxPopover } from './ComboboxPopover';

export default { title: 'ComboboxPopover' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <ComboboxPopover data={['React', 'Angular', 'Vue', 'Svelte']}>
        <ComboboxPopover.Target>
          <Button>Open dropdown</Button>
        </ComboboxPopover.Target>
      </ComboboxPopover>
    </div>
  );
}
