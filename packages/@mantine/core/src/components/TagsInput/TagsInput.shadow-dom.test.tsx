import { fireEvent, render } from '@testing-library/react';
import { MantineProvider } from '../../core';
import { TagsInput } from './TagsInput';

function renderInShadowDom(ui: React.ReactNode) {
  const host = document.createElement('div');
  const shadow = host.attachShadow({ mode: 'open' });
  const container = document.createElement('div');
  shadow.appendChild(container);
  document.body.appendChild(host);

  return { ...render(ui, { container }), host, shadow, container };
}

function tagsInput(onChange: jest.Mock) {
  return (
    <MantineProvider env="test">
      <TagsInput
        data={['React', 'Vue']}
        onChange={onChange}
        defaultSearchValue="Re"
        defaultDropdownOpened
        comboboxProps={{ withinPortal: false }}
      />
    </MantineProvider>
  );
}

describe('@mantine/core/TagsInput shadow DOM', () => {
  it('does not accept the search value when an option is selected inside shadow DOM', () => {
    const onChange = jest.fn();
    const { shadow, rerender } = renderInShadowDom(tagsInput(onChange));

    // The combobox list id is assigned in an effect; rerender so the component reads its value.
    rerender(tagsInput(onChange));

    const list = shadow.querySelector('[role="listbox"]')!;
    const option = list.querySelector('[data-combobox-option]')!;
    option.setAttribute('data-combobox-selected', 'true');

    fireEvent.keyDown(shadow.querySelector('input')!, { key: 'Enter' });

    expect(onChange).not.toHaveBeenCalled();
  });
});
