import { act, render, screen, userEvent, waitFor, within } from '@test-utils';
import { Notifications, notifications } from '@mantine/notifications';
import { FlightRoutePicker } from './FlightRoutePicker';

afterEach(() => act(() => notifications.clean()));

function setup() {
  const user = userEvent.setup();
  render(
    <>
      <Notifications />
      <FlightRoutePicker />
    </>
  );
  return {
    user,
    from: screen.getByRole('combobox', { name: /From/ }),
    to: screen.getByRole('combobox', { name: /To/ }),
  };
}

async function pick(
  user: ReturnType<typeof userEvent.setup>,
  input: HTMLElement,
  query: string,
  option: RegExp
) {
  await user.click(input);
  await user.clear(input);
  await user.type(input, query);
  await user.click(screen.getByRole('option', { name: option }));
}

describe('FlightRoutePicker', () => {
  it('starts with an inactive swap control', () => {
    setup();
    expect(screen.getByRole('button', { name: 'Swap departure and destination' })).toBeDisabled();
  });

  it('offers popular destinations on an empty field', async () => {
    const { user, from } = setup();
    await user.click(from);
    expect(
      within(screen.getByRole('listbox')).getByText('Popular destinations')
    ).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: /London, United Kingdom · All airports/ })
    ).toBeInTheDocument();
  });

  it('groups a city option ahead of its matching airports', async () => {
    const { user, from } = setup();
    await user.type(from, 'sao');
    const options = screen.getAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      expect.stringContaining('São Paulo, Brazil · All airports'),
      expect.stringContaining('GRU · São Paulo Guarulhos'),
      expect.stringContaining('CGH · São Paulo Congonhas'),
    ]);
  });

  it('moves focus to destination after a departure pick', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    expect(to).toHaveFocus();
  });

  it('shows the selected airport code and name', async () => {
    const { user, from } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    expect(from).toHaveValue('LHR · London Heathrow');
  });

  it('prevents choosing the departure airport as the destination', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    await user.type(to, 'LHR');
    expect(
      screen.getByRole('option', { name: /LHR · London Heathrow.*Selected as departure/ })
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('prevents a city from being selected opposite one of its airports', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    await user.type(to, 'London');
    expect(
      screen.getByRole('option', {
        name: /London, United Kingdom · All airports.*Selected as departure/,
      })
    ).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('option', { name: /LGW · London Gatwick/ })).not.toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('prevents airports opposite their selected city', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'London', /London, United Kingdom · All airports/);
    await user.type(to, 'London');
    expect(
      screen.getByRole('option', { name: /LHR · London Heathrow.*Selected as departure/ })
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('allows different airports of the same city', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    await pick(user, to, 'LGW', /LGW · London Gatwick/);
    expect(to).toHaveValue('LGW · London Gatwick');
  });

  it('shows recent choices from both fields on the empty query', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    await pick(user, to, 'CDG', /CDG · Paris Charles de Gaulle/);
    await user.click(from);
    const recent = within(screen.getByRole('listbox'))
      .getByText('Recent')
      .closest('[role="group"]');
    expect(recent).not.toBeNull();
    expect(
      within(recent as HTMLElement).getByRole('option', { name: /CDG · Paris Charles de Gaulle/ })
    ).toBeInTheDocument();
    expect(
      within(recent as HTMLElement).getByRole('option', { name: /LHR · London Heathrow/ })
    ).toBeInTheDocument();
  });

  it('swaps the values without changing their airports', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    await pick(user, to, 'CDG', /CDG · Paris Charles de Gaulle/);
    await user.click(screen.getByRole('button', { name: 'Swap departure and destination' }));
    expect(from).toHaveValue('CDG · Paris Charles de Gaulle');
    expect(to).toHaveValue('LHR · London Heathrow');
  });

  it('shows validation on both missing fields when submitting', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Search flights' }));
    expect(screen.getByText('Choose a departure airport')).toBeInTheDocument();
    expect(screen.getByText('Choose a destination airport')).toBeInTheDocument();
  });

  it('requires only the remaining field after one is picked', async () => {
    const { user, from } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    await user.click(screen.getByRole('button', { name: 'Search flights' }));
    expect(screen.queryByText('Choose a departure airport')).not.toBeInTheDocument();
    expect(screen.getByText('Choose a destination airport')).toBeInTheDocument();
  });

  it('submits city codes and airport code as JSON', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'London', /London, United Kingdom · All airports/);
    await pick(user, to, 'CDG', /CDG · Paris Charles de Gaulle/);
    await user.click(screen.getByRole('button', { name: 'Search flights' }));
    expect(JSON.parse(screen.getByLabelText('Flight search JSON').textContent!)).toEqual({
      from: ['LHR', 'LGW', 'STN', 'LTN', 'LCY'],
      to: ['CDG'],
    });
  });

  it('shows a short notification on a valid search', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    await pick(user, to, 'CDG', /CDG · Paris Charles de Gaulle/);
    await user.click(screen.getByRole('button', { name: 'Search flights' }));
    expect(await screen.findByText('Searching flights')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByLabelText('Flight search JSON')).toBeInTheDocument());
  });

  it('supports arrow navigation and Enter on search results', async () => {
    const { user, from } = setup();
    await user.type(from, 'sao');
    await user.keyboard('{ArrowDown}{Enter}');
    expect(from).toHaveValue('São Paulo · All airports');
  });

  it('does not submit the previous departure while replacement text is being edited', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    await pick(user, to, 'CDG', /CDG · Paris Charles de Gaulle/);
    await user.click(from);
    await user.clear(from);
    await user.type(from, 'Tokyo');
    await user.keyboard('{Enter}');
    expect(screen.queryByLabelText('Flight search JSON')).not.toBeInTheDocument();
    expect(screen.getByText('Choose a departure airport')).toBeInTheDocument();
  });

  it('requires a new departure after clearing a selected airport', async () => {
    const { user, from, to } = setup();
    await pick(user, from, 'LHR', /LHR · London Heathrow/);
    await pick(user, to, 'CDG', /CDG · Paris Charles de Gaulle/);
    await user.click(from);
    await user.clear(from);
    await user.click(screen.getByRole('button', { name: 'Search flights' }));
    expect(from).toHaveValue('');
    expect(screen.getByText('Choose a departure airport')).toBeInTheDocument();
  });
});
