import { GaugeChart } from './GaugeChart';

export default { title: 'GaugeChart' };

export function Usage() {
  return <GaugeChart value={72} />;
}
