import { Tabs } from './Tabs';

export default {
  title: 'Tabs',
};

export function Usage() {
  return (
    <Tabs defaultValue="react">
      <Tabs.List>
        <Tabs.Tab value="react">React</Tabs.Tab>
        <Tabs.Tab value="svelte">Svelte</Tabs.Tab>
        <Tabs.Tab value="angular">Angular</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="react">React panel</Tabs.Panel>
      <Tabs.Panel value="svelte">Svelte panel</Tabs.Panel>
      <Tabs.Panel value="angular">Angular panel</Tabs.Panel>
    </Tabs>
  );
}
