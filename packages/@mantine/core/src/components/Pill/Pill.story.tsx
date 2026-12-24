import { Pill } from './Pill';

export default { title: 'Pill' };

export function Usage() {
  return (
    <>
      <div style={{ padding: 40, display: 'flex', gap: 20 }}>
        <Pill withRemoveButton size="xs">
          XS pill
        </Pill>
        <Pill withRemoveButton size="sm">
          SM pill
        </Pill>
        <Pill withRemoveButton size="md">
          MD pill
        </Pill>
        <Pill withRemoveButton size="lg">
          LG pill
        </Pill>
        <Pill withRemoveButton size="xl">
          XL pill
        </Pill>
      </div>
      <div
        style={{ padding: 40, display: 'flex', gap: 20, background: 'var(--mantine-color-gray-0)' }}
      >
        <Pill withRemoveButton variant="contrast" size="xs">
          XS pill
        </Pill>
        <Pill withRemoveButton variant="contrast" size="sm">
          SM pill
        </Pill>
        <Pill withRemoveButton variant="contrast" size="md">
          MD pill
        </Pill>
        <Pill withRemoveButton variant="contrast" size="lg">
          LG pill
        </Pill>
        <Pill withRemoveButton variant="contrast" size="xl">
          XL pill
        </Pill>
      </div>
    </>
  );
}
