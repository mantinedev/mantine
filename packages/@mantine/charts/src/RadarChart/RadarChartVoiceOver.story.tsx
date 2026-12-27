import { useId, useState } from 'react';
import { VoiceOverStart } from '../../../../../.storybook/VoiceOverStart';
import { RadarChart } from './RadarChart';

export default { title: 'VoiceOver/RadarChart' };

export function Scores() {
  const titleId = useId();
  const descriptionId = useId();
  const radarChartProps = {
    accessibilityLayer: true,
    'aria-labelledby': titleId,
    'aria-describedby': descriptionId,
  };

  return (
    <>
      <VoiceOverStart />
      <h2 id={titleId}>Language skills</h2>
      <p id={descriptionId}>Three tests scored out of ten.</p>
      <RadarChart
        h={300}
        radarChartProps={radarChartProps}
        dataKey="skill"
        data={[
          { skill: 'Reading', scores: { am: 0, pm: 9 } },
          { skill: 'Writing', scores: { am: 4, pm: 6 } },
          { skill: 'Listening', scores: { am: 7, pm: 2 } },
        ]}
        series={[
          { name: 'scores.am', label: 'Morning points', color: 'blue' },
          { name: 'scores.pm', label: 'Evening points', color: 'teal' },
        ]}
        withLegend
      />
      <input aria-label="After" readOnly />
    </>
  );
}

const practice = [
  { skill: 'Pitch', solo: 3, duet: 4 },
  { skill: 'Rhythm', solo: 7, duet: 5 },
  { skill: 'Tempo', solo: 8, duet: 6 },
];

const final = [
  { skill: 'Tempo', solo: 9, duet: 8 },
  { skill: 'Pitch', solo: 6, duet: 7 },
  { skill: 'Rhythm', solo: 10, duet: 9 },
];

export function Revision() {
  const [showFinal, setShowFinal] = useState(false);

  return (
    <>
      <VoiceOverStart />
      <RadarChart
        h={300}
        radarChartProps={{
          title: 'Music results',
          desc: showFinal ? 'Final scores out of ten.' : 'Practice scores out of ten.',
        }}
        dataKey="skill"
        data={showFinal ? final : practice}
        series={[
          { name: 'solo', label: 'Solo points', color: 'blue' },
          { name: 'duet', label: 'Duet points', color: 'teal' },
        ]}
        withTooltip
      />
      <button type="button" onClick={() => setShowFinal((current) => !current)}>
        {showFinal ? 'Use practice scores' : 'Use final scores'}
      </button>
      <input aria-label="After" readOnly />
    </>
  );
}

export function RevisionFirst() {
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
      <Revision />
    </div>
  );
}
