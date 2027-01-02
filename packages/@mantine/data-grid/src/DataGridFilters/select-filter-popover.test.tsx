import { act, Activity, StrictMode, useState } from 'react';
import { waitFor } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { DataGrid, DataGridSelectFilterProps, selectFilterFn, useDataGrid } from '../index';

const data = [{ team: 'Core' }, { team: 'Docs' }];
const columns = [{ accessorKey: 'team', header: 'Team', filterFn: selectFilterFn }];

function Grid({ popoverProps }: Pick<DataGridSelectFilterProps, 'popoverProps'>) {
  const store = useDataGrid({ data, columns, withFaceting: true });
  return (
    <DataGrid store={store}>
      <DataGrid.Toolbar>
        <DataGrid.SelectFilter column="team" multiple={false} popoverProps={popoverProps} />
      </DataGrid.Toolbar>
    </DataGrid>
  );
}

describe('@mantine/data-grid/DataGridSelectFilter popover', () => {
  it('notifies the controlled parent on trigger and selection and restores keyboard focus', async () => {
    const changed = jest.fn();
    function Controlled() {
      const [opened, setOpened] = useState(false);
      return (
        <Grid
          popoverProps={{
            opened,
            onChange: (next) => {
              changed(next);
              setOpened(next);
            },
          }}
        />
      );
    }

    render(<Controlled />);
    const trigger = screen.getByRole('button', { name: 'Team' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const option = screen.getByRole('radio', { name: /Docs/ });
    option.focus();
    await userEvent.keyboard(' ');
    expect(changed.mock.calls).toEqual([[true], [false]]);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveTextContent('Docs');
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('keeps the popover state supplied by a parent that rejects changes', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const { rerender } = render(<Grid popoverProps={{ opened: false, onChange }} />);
    const trigger = screen.getByRole('button', { name: 'Team' });
    await user.pointer({ target: trigger, keys: '[MouseLeft>]' });
    expect(onChange).toHaveBeenLastCalledWith(true);
    await user.pointer('[/MouseLeft]');
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await act(async () => rerender(<Grid popoverProps={{ opened: true, onChange }} />));
    await userEvent.click(screen.getByRole('radio', { name: /Core/ }));
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('honors defaultOpened and still closes when only onChange is provided', async () => {
    const onChange = jest.fn();
    render(<Grid popoverProps={{ defaultOpened: true, onChange }} />);
    const option = screen.getByRole('radio', { name: /Docs/ });
    await userEvent.click(option);
    expect(onChange.mock.calls).toEqual([[false]]);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('preserves a parent-controlled popover on re-show and remount without emitting changes', async () => {
    const changed = jest.fn();
    function Host({ visible, version }: { visible: boolean; version: number }) {
      const [opened, setOpened] = useState(false);
      return (
        <StrictMode>
          <Activity mode={visible ? 'visible' : 'hidden'}>
            <Grid
              key={version}
              popoverProps={{
                opened,
                onChange: (next) => {
                  changed(next);
                  setOpened(next);
                },
              }}
            />
          </Activity>
        </StrictMode>
      );
    }
    const { rerender } = render(<Host visible version={1} />);
    await userEvent.click(screen.getByRole('button', { name: 'Team' }));
    await act(async () => rerender(<Host visible={false} version={1} />));
    await act(async () => rerender(<Host visible version={1} />));
    await act(async () => rerender(<Host visible version={2} />));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(changed.mock.calls).toEqual([[true]]);
  });
});
