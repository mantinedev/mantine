import { Accordion } from './Accordion';

export default { title: 'Accordion' };

export function Usage() {
  return (
    <Accordion defaultValue="customize">
      <Accordion.Item value="customize">
        <Accordion.Control>Customization</Accordion.Control>
        <Accordion.Panel>Change colors, fonts and shadows in the theme.</Accordion.Panel>
      </Accordion.Item>
      <Accordion.Item value="styles">
        <Accordion.Control>Styles API</Accordion.Control>
        <Accordion.Panel>Apply styles to individual parts of a component.</Accordion.Panel>
      </Accordion.Item>
    </Accordion>
  );
}
