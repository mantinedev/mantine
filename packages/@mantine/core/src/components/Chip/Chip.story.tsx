import { Chip } from './Chip';

export default { title: 'Chip' };

export function Usage() {
  return (
    <div style={{ padding: 40, display: 'flex', gap: 4 }}>
      <Chip type="checkbox" variant="light" defaultChecked size="xs">
        Light
      </Chip>
      <Chip type="checkbox" defaultChecked size="xs">
        Filled
      </Chip>
      <Chip type="checkbox" variant="outline" defaultChecked size="xs">
        Outline
      </Chip>
    </div>
  );
}
