import { Tooltip } from './Tooltip';

export default { title: 'Tooltip' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Tooltip position="bottom" interactive label="Tooltip label">
        <button>target</button>
      </Tooltip>
    </div>
  );
}
