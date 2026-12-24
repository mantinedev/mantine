import { ColorWheel } from './ColorWheel';

export default { title: 'ColorWheel' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <ColorWheel aria-label="Hue" />
    </div>
  );
}
