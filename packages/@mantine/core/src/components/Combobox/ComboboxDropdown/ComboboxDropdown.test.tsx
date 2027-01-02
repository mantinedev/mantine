import { createContextContainer, render, screen, tests, userEvent } from '@mantine-tests/core';
import { Combobox } from '../Combobox';
import { useCombobox } from '../use-combobox/use-combobox';
import {
  ComboboxDropdown,
  ComboboxDropdownProps,
  ComboboxDropdownStylesNames,
} from './ComboboxDropdown';

const TestContainer = createContextContainer(ComboboxDropdown, Combobox, {
  withinPortal: false,
  keepMounted: true,
});

const defaultProps: ComboboxDropdownProps = {};

describe('@mantine/core/ComboboxDropdown', () => {
  tests.itSupportsSystemProps<ComboboxDropdownProps, ComboboxDropdownStylesNames>({
    component: TestContainer,
    props: defaultProps,
    children: true,
    displayName: '@mantine/core/ComboboxDropdown',
    stylesApiSelectors: ['dropdown'],
    stylesApiName: 'Combobox',
    selector: '.mantine-Combobox-dropdown',
    compound: true,
    providerStylesApi: false,
  });

  tests.itThrowsContextError({
    component: ComboboxDropdown,
    props: defaultProps,
    error: 'Combobox component was not found in tree',
  });

  it('only exposes the list to the target while the dropdown is visible', async () => {
    function Example({ hidden }: { hidden?: boolean }) {
      const store = useCombobox({ defaultOpened: true });
      return (
        <Combobox store={store} withinPortal={false}>
          <Combobox.Target>
            <input aria-label="City" onChange={store.resetSelectedOption} />
          </Combobox.Target>
          <Combobox.Dropdown hidden={hidden}>
            <Combobox.Options id="cities" aria-label="City">
              <Combobox.Option value="Milan">Milan</Combobox.Option>
            </Combobox.Options>
          </Combobox.Dropdown>
        </Combobox>
      );
    }
    const { rerender } = render(<Example />);
    const target = screen.getByRole('combobox');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(target).toHaveAttribute('aria-controls', 'cities');
    expect(target).toHaveAttribute('aria-activedescendant', screen.getByRole('option').id);
    rerender(<Example hidden />);
    expect(target).toHaveAttribute('aria-expanded', 'false');
    expect(target).not.toHaveAttribute('aria-controls');
    expect(target).not.toHaveAttribute('aria-activedescendant');
    await userEvent.keyboard('M');
    rerender(<Example />);
    expect(target).toHaveAttribute('aria-expanded', 'true');
    expect(target).toHaveAttribute('aria-controls', 'cities');
    expect(screen.getByRole('option')).not.toHaveAttribute('data-combobox-selected');
    expect(target).not.toHaveAttribute('aria-activedescendant');
  });

  it('sets data-hidden attribute based on hidden prop', () => {
    const { container, rerender } = render(<TestContainer hidden>test</TestContainer>);
    expect(container.querySelector('.mantine-Combobox-dropdown')).toHaveAttribute('data-hidden');

    rerender(<TestContainer hidden={false}>test</TestContainer>);
    expect(container.querySelector('.mantine-Combobox-dropdown')).not.toHaveAttribute(
      'data-hidden'
    );
  });
});
