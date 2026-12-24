import { Paper } from '../../index';
import { Stat } from './Stat';

export default { title: 'Stat' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 260 }}>
      <Paper withBorder p="md" radius="md">
        <Stat label="Active users" value={92410} thousandSeparator diff={12.4} />
      </Paper>
    </div>
  );
}
