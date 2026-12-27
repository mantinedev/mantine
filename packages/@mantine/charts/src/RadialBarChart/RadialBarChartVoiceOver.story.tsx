import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { RadialBarChart } from './RadialBarChart';

export default { title: 'VoiceOver/RadialBarChart' };

const data = [
  { name: 'North', used: 37.5, color: 'teal' },
  { name: 'East', used: 0, color: 'blue' },
  { name: 'South', used: 100, color: 'orange' },
];

export function Capacity() {
  return (
    <>
      <VoiceOverStart />
      <RadialBarChart
        h={300}
        radialBarChartProps={{ title: 'Storage use', desc: 'Capacity used at each depot.' }}
        data={data}
        dataKey="used"
        domain={[0, 100]}
        withLegend
        valueFormatter={(value) => `${value} percent`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function WithoutTooltip() {
  return (
    <>
      <VoiceOverStart />
      <RadialBarChart
        h={300}
        accessibilityLayer={false}
        radialBarChartProps={{ title: 'Depot usage', accessibilityLayer: true }}
        data={data}
        dataKey="used"
        domain={[0, 100]}
        withTooltip={false}
        withLabels
        valueFormatter={(value) => `${value}%`}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function WithoutTooltipFirst() {
  return (
    <div
      ref={(root) => {
        if (!root) return;
        const before = root.querySelector<HTMLInputElement>('input[aria-label="Before"]')!;
        const rest = Array.from(root.children).filter(
          (node): node is HTMLElement => node instanceof HTMLElement && !node.contains(before)
        );
        const release = (event: KeyboardEvent) => {
          if (event.altKey && event.shiftKey && event.key === 'Home') {
            rest.forEach((el) => { el.inert = false; });
            root.dataset.entryReady = 'true';
          }
        };
        rest.forEach((el) => { el.inert = true; });
        window.addEventListener('keydown', release, true);
        before.focus();
        return () => {
          rest.forEach((el) => { el.inert = false; });
          window.removeEventListener('keydown', release, true);
        };
      }}
      onFocusCapture={(event) => {
        if (event.target.closest('svg[role="application"]')) {
          const before = event.currentTarget.querySelector<HTMLInputElement>('input[aria-label="Before"]')!;
          before.value = before.value ? 'Before repeat' : 'Before visited';
        }
      }}
    >
      <WithoutTooltip />
    </div>
  );
}
