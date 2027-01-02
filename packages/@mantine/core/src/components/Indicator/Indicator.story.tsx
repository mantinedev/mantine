import { Box } from '../../core';
import { Avatar } from '../Avatar';
import { Indicator } from './Indicator';

export default { title: 'Indicator' };

export function Usage() {
  return (
    <Box p={40}>
      <Indicator inline withBorder>
        <Avatar radius={0} />
      </Indicator>
    </Box>
  );
}
