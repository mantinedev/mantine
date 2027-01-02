import { render, renderWithAct, screen } from '@mantine-tests/core';
import { Spotlight } from './Spotlight';
import { createSpotlightStore } from './spotlight.store';

const rootProps = { forceOpened: true, withinPortal: false, transitionProps: { duration: 0 } };
const defaultProps = { ...rootProps, actions: [] };

describe('@mantine/spotlight/Spotlight dialog', () => {
  it('names the default dialog independently of the search placeholder without adding a header', async () => {
    await renderWithAct(
      <Spotlight
        {...rootProps}
        store={createSpotlightStore()}
        actions={[{ id: 'atlas', label: 'Atlas' }]}
        searchProps={{ placeholder: 'Search actions' }}
      />
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Command palette');
    expect(dialog.querySelector('header')).toBeNull();
    expect(dialog).not.toHaveTextContent('Command palette');
  });

  it('uses the compound dialog title and restores the fallback when the title is removed', () => {
    const view = (title?: React.ReactNode) => (
      <Spotlight.Root {...rootProps} title={title} attributes={{ content: { 'data-app': 'docs' } }}>
        <Spotlight.Search aria-label="Find command" />
      </Spotlight.Root>
    );
    const { rerender } = render(view(<span>Commands</span>));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Commands');
    expect(dialog).toHaveAttribute('aria-labelledby', screen.getByRole('heading').id);
    expect(dialog).not.toHaveAttribute('aria-label');

    rerender(view());
    expect(dialog).toHaveAccessibleName('Command palette');
    expect(dialog).toHaveAttribute('data-app', 'docs');
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Find command');
  });

  it.each([
    { source: 'aria-label', props: { 'aria-label': 'Quick actions' } },
    {
      source: 'content aria-label',
      props: { attributes: { content: { 'aria-label': 'Quick actions' } } },
    },
    { source: 'content title', props: { attributes: { content: { title: 'Quick actions' } } } },
  ])('preserves the dialog name supplied by $source', ({ props }) => {
    render(<Spotlight {...defaultProps} {...props} />);
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Quick actions');
  });

  it.each([
    { source: 'props', props: { 'aria-labelledby': 'commands-label' } },
    {
      source: 'attributes.content',
      props: { attributes: { content: { 'aria-labelledby': 'commands-label' } } },
    },
  ])('uses aria-labelledby from $source without adding a fallback label', ({ props }) => {
    render(
      <>
        <span id="commands-label">Project commands</span>
        <Spotlight {...defaultProps} {...props} />
      </>
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Project commands');
    expect(dialog).not.toHaveAttribute('aria-label');
  });

  it.each(['Spotlight', 'SpotlightRoot', 'Modal', 'ModalContent'])(
    'preserves the aria-label from %s theme defaults',
    (component) => {
      render(<Spotlight {...defaultProps} />, {
        components: { [component]: { defaultProps: () => ({ 'aria-label': 'Befehle' }) } },
      });
      expect(screen.getByRole('dialog')).toHaveAccessibleName('Befehle');
    }
  );

  it.each(['Modal', 'ModalRoot'])('preserves %s theme content attributes', (component) => {
    const attributes = { content: { 'aria-label': 'Actions rapides' } };
    render(<Spotlight {...defaultProps} />, {
      components: { [component]: { defaultProps: { attributes } } },
    });
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Actions rapides');
  });

  it('uses the title from Modal theme defaults without adding a fallback label', () => {
    render(<Spotlight {...defaultProps} />, {
      components: { Modal: { defaultProps: { title: 'Actions' } } },
    });
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName('Actions');
    expect(dialog).not.toHaveAttribute('aria-label');
  });
});
