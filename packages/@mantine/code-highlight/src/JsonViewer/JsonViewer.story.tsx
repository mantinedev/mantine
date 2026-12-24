import { JsonViewer } from './JsonViewer';

export default { title: 'JsonViewer' };

const simpleData = {
  name: 'Mantine',
  version: '9.7.0',
  stable: true,
  deprecated: null,
  tags: ['react', 'ui', 'components'],
};

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 700 }}>
      <JsonViewer value={simpleData} />
    </div>
  );
}
