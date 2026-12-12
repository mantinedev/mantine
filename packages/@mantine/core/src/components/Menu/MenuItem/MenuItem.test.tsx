import { createContextContainer, render, screen, tests, userEvent } from '@mantine-tests/core';
import { Menu } from '../Menu';
import { MenuItem, MenuItemProps, MenuItemStylesNames } from './MenuItem';

const TestContainer = createContextContainer<any>(MenuItem, Menu, { opened: true });

const defaultProps: MenuItemProps = {
  children: 'test-menu-item',
  leftSection: '$$',
};

describe('@mantine/core/MenuItem', () => {
  tests.itSupportsSystemProps<MenuItemProps, MenuItemStylesNames>({
    component: TestContainer as any,
    props: defaultProps,
    polymorphic: true,
    children: true,
    displayName: '@mantine/core/MenuItem',
    stylesApiSelectors: ['item', 'itemSection', 'itemLabel'],
    stylesApiName: 'Menu',
    compound: true,
    providerStylesApi: false,
  });

  it('allows to add onMouseEnter and onMouseLeave events', async () => {
    const onMouseEnter = jest.fn();
    const onMouseLeave = jest.fn();
    render(<TestContainer onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} />);

    await userEvent.hover(screen.getByRole('menuitem'));
    expect(onMouseEnter).toHaveBeenCalled();
    expect(onMouseLeave).not.toHaveBeenCalled();

    await userEvent.unhover(screen.getByRole('menuitem'));
    expect(onMouseLeave).toHaveBeenCalled();
  });

  it('allows to add onClick event', async () => {
    const spy = jest.fn();
    render(<TestContainer onClick={spy} />);
    expect(spy).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('menuitem'));
    expect(spy).toHaveBeenCalled();
  });

  it('renders given leftSection and rightSection', () => {
    render(<TestContainer leftSection="test-left-section" rightSection="test-right-section" />);
    expect(screen.getByText('test-left-section')).toBeInTheDocument();
    expect(screen.getByText('test-right-section')).toBeInTheDocument();
  });

  it('sets aria-disabled when data-disabled is set', () => {
    render(<TestContainer data-disabled />);
    expect(screen.getByRole('menuitem')).toHaveAttribute('aria-disabled', 'true');
  });

  it('does not set aria-disabled by default', () => {
    render(<TestContainer />);
    expect(screen.getByRole('menuitem')).not.toHaveAttribute('aria-disabled');
  });

  it('keeps explicit aria-disabled prop', () => {
    const { rerender } = render(<TestContainer aria-disabled />);
    expect(screen.getByRole('menuitem')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('menuitem')).not.toHaveAttribute('data-disabled');

    rerender(<TestContainer aria-disabled={false} />);
    expect(screen.getByRole('menuitem')).toHaveAttribute('aria-disabled', 'false');
  });

  it('uses the color scheme aware text color for theme colors without a shade', () => {
    render(<TestContainer color="red" />);
    expect(screen.getByRole('menuitem')).toHaveStyle({
      '--menu-item-color': 'var(--mantine-color-red-text)',
    });
  });

  it('uses the color scheme aware text color in checkbox items', () => {
    render(
      <Menu opened>
        <Menu.CheckboxItem color="red">test-checkbox-item</Menu.CheckboxItem>
      </Menu>
    );
    expect(screen.getByRole('menuitemcheckbox')).toHaveStyle({
      '--menu-item-color': 'var(--mantine-color-red-text)',
    });
  });
});
