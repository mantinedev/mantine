import { Button } from '../../components/Button';
import { MantineProvider } from './MantineProvider';

export default { title: 'MantineProvider' };

export function Usage() {
  return (
    <MantineProvider theme={{ primaryColor: 'teal' }}>
      <Button>Button</Button>
    </MantineProvider>
  );
}
