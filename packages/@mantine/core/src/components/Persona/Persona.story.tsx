import { Persona } from './Persona';

export default { title: 'Persona' };

export function Usage() {
  return (
    <Persona name="Jane Doe" secondaryText="Software engineer" presence={{ status: 'available' }} />
  );
}
