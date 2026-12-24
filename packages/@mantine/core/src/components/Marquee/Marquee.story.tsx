import { Box } from '../../core';
import { Marquee } from './Marquee';

export default { title: 'Marquee' };

const colors = ['blue', 'cyan', 'teal', 'green', 'lime', 'yellow', 'orange', 'red'];

function ColorBoxes() {
  return colors.map((color) => (
    <Box
      key={color}
      w={40}
      h={40}
      style={{ backgroundColor: `var(--mantine-color-${color}-6)`, borderRadius: 4 }}
    />
  ));
}

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Marquee>
        <ColorBoxes />
      </Marquee>
    </div>
  );
}
