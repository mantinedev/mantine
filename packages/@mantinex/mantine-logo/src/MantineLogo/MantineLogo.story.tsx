import { MantineLogoRounded } from './MantineLogoRounded';
import { MantineLogoText } from './MantineLogoText';

export default { title: 'x/MantineLogo' };

export function Usage() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 40 }}>
      <MantineLogoRounded size={40} />
      <MantineLogoText size={30} />
    </div>
  );
}
