import { Editable } from './Editable';

export default { title: 'Editable' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 320 }}>
      <Editable defaultValue="Project name" onValueCommit={(v) => console.log('commit', v)} />
    </div>
  );
}
