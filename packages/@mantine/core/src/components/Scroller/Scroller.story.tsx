import { Badge } from '../Badge';
import { Group } from '../Group';
import { Scroller } from './Scroller';

export default { title: 'Scroller' };

function ColorBadges() {
  return Array.from({ length: 20 }).map((_, index) => (
    <Badge key={index} variant="default" size="lg" miw="fit-content">
      Badge {index + 1}
    </Badge>
  ));
}

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 600 }}>
      <Scroller>
        <Group gap="xs" wrap="nowrap">
          <ColorBadges />
        </Group>
      </Scroller>
    </div>
  );
}
