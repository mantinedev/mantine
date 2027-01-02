import { Box } from '../../core';
import { Tilt } from './Tilt';

export default { title: 'Tilt' };

function Card({ children }: { children?: React.ReactNode }) {
  return (
    <Box
      style={{
        width: 320,
        height: 220,
        borderRadius: 16,
        color: 'white',
        backgroundImage: 'linear-gradient(135deg, #4263eb, #ae3ec9)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </Box>
  );
}

export function Usage() {
  return (
    <div style={{ padding: 80 }}>
      <Tilt withGlare radius={16}>
        <Card>Hover to tilt</Card>
      </Tilt>
    </div>
  );
}
