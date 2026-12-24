import { MultiSelect } from './MultiSelect';

export default { title: 'MultiSelect' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <MultiSelect<
        | 'React'
        | 'Angular'
        | 'Svelte'
        | 'Vue'
        | 'Ember'
        | 'Backbone'
        | 'Preact'
        | 'Inferno'
        | 'Aurelia'
        | 'Meteor'
        | number
      >
        data={[
          'React',
          'Angular',
          'Svelte',
          'Vue',
          'Ember',
          'Backbone',
          'Preact',
          'Inferno',
          'Aurelia',
          'Meteor',
          100,
        ]}
        placeholder="Select something"
        searchable
        selectFirstOptionOnChange
        onChange={console.log}
      />
    </div>
  );
}
