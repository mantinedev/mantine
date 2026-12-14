import { RingProgress } from './RingProgress';

export default { title: 'RingProgress' };

export function ColorsIndex() {
  return (
    <div style={{ padding: 40 }}>
      <RingProgress
        label="Hello"
        sectionGap={2}
        startAngle={45}
        sections={[
          {
            value: 10,
            color: 'blue.4',
          },
          {
            value: 10,
            color: 'red.1',
          },
          {
            value: 10,
            color: 'orange.9',
          },
        ]}
      />
    </div>
  );
}

export function ThicknessOverlap() {
  return (
    <div style={{ padding: 40 }}>
      <RingProgress
        size={60}
        thickness={22}
        sections={[
          {
            value: 10,
            color: 'blue.4',
          },
          {
            value: 40,
            color: 'red.1',
          },
          {
            value: 30,
            color: 'orange.9',
          },
        ]}
      />
    </div>
  );
}

export function WithTooltips() {
  return (
    <div style={{ padding: 40 }}>
      <RingProgress
        sections={[
          { value: 40, color: 'cyan', tooltip: 'Hello' },
          { value: 20, color: 'blue', tooltip: 'There' },
          { value: 15, color: 'indigo', tooltip: 'You' },
        ]}
      />
    </div>
  );
}

export function Unstyled() {
  return (
    <div style={{ padding: 40 }}>
      <RingProgress
        unstyled
        sections={[
          { value: 40, color: 'cyan', tooltip: 'Hello' },
          { value: 20, color: 'blue', tooltip: 'There' },
          { value: 15, color: 'indigo', tooltip: 'You' },
        ]}
      />
    </div>
  );
}

export function WithSectionProps() {
  return (
    <div style={{ padding: 40 }}>
      <RingProgress
        sections={[
          { value: 40, color: 'cyan', onClick: () => console.log('1') },
          { value: 20, color: 'blue', onClick: () => console.log('2') },
          { value: 15, color: 'indigo', onClick: () => console.log('3') },
        ]}
      />
    </div>
  );
}

export function WithRootColor() {
  return (
    <div style={{ padding: 40 }}>
      <RingProgress
        sections={[
          { value: 40, color: 'cyan' },
          { value: 20, color: 'blue' },
          { value: 15, color: 'indigo' },
        ]}
        rootColor="red"
      />
    </div>
  );
}

export function Segments() {
  return (
    <div style={{ padding: 40, display: 'flex', gap: 40 }}>
      <RingProgress segments={15} sections={[{ value: (8 / 15) * 100, color: 'orange' }]} />
      <RingProgress
        segments={15}
        roundCaps
        size={112}
        thickness={12}
        sections={[{ value: (8 / 15) * 100, color: 'orange' }]}
      />
      <RingProgress
        segments={6}
        roundCaps
        sections={[
          { value: 33.4, color: 'teal' },
          { value: 16.7, color: 'blue' },
        ]}
      />
    </div>
  );
}
