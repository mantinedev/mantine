import { CompareSlider } from './CompareSlider';

export default { title: 'CompareSlider' };

function Panel({ color, label }: { color: string; label: string }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: 32,
        fontWeight: 700,
        background: color,
      }}
    >
      {label}
    </div>
  );
}

const before = <Panel color="var(--mantine-color-blue-6)" label="Before" />;

const after = <Panel color="var(--mantine-color-pink-6)" label="After" />;

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 500 }}>
      <CompareSlider aria-label="Compare" before={before} after={after} h={300} />
    </div>
  );
}
