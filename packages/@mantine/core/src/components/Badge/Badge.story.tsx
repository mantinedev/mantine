import { Badge } from './Badge';

export default { title: 'Badge' };

export function Usage() {
  return (
    <div
      style={{
        padding: 40,
        display: 'flex',
        gap: '1rem',
        background: 'rgba(0, 0, 0, 0.05)',
        flexWrap: 'wrap',
      }}
    >
      <Badge>Filled</Badge>
      <Badge variant="light">Light</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="dot">Dot</Badge>
      <Badge variant="transparent">Transparent</Badge>
      <Badge variant="white">White</Badge>
      <Badge variant="gradient">Gradient</Badge>
      <Badge variant="default">Default</Badge>

      <Badge leftSection="L">Left section</Badge>
      <Badge rightSection="R">Right section</Badge>
      <Badge leftSection="L" rightSection="R">
        Both sections
      </Badge>
    </div>
  );
}
