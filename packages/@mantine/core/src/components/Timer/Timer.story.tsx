import { Timer } from './Timer';

export default { title: 'Timer' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Timer countdown startMs={90_000} autoStart />
    </div>
  );
}
