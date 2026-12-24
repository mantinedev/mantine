import { Splitter } from './Splitter';

export default { title: 'Splitter' };

export function Usage() {
  return (
    <Splitter h={300}>
      <Splitter.Pane defaultSize={50} min={20} bg="blue">
        <div style={{ padding: 20, color: 'white' }}>Left pane</div>
      </Splitter.Pane>
      <Splitter.Pane defaultSize={50} min={20} bg="teal">
        <div style={{ padding: 20, color: 'white' }}>Right pane</div>
      </Splitter.Pane>
    </Splitter>
  );
}
