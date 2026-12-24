import { Button } from '@mantine/core';
import { Spotlight } from './Spotlight';

export default { title: 'Spotlight' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Spotlight
        actions={[
          { id: 'home', label: 'Home', description: 'Home page' },
          { id: 'about', label: 'About', description: 'About me' },
          { id: 'contact', label: 'Contact', description: 'Contact me' },
        ]}
        searchProps={{ placeholder: 'Search actions' }}
        nothingFound="No actions found"
      />
      <Button onClick={Spotlight.open}>Open spotlight</Button>
    </div>
  );
}
