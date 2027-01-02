import { AngleSlider } from './AngleSlider';

export default { title: 'AngleSlider' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <AngleSlider size={100} formatLabel={(value) => `${value}°`} />
    </div>
  );
}
