import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { HeadlessMantineProvider } from '../../core';
import { Pagination } from './Pagination';
import { PaginationNextIcon } from './Pagination.icons';

describe('@mantine/core/Pagination control names', () => {
  tests.axe([<Pagination total={2} withEdges key="defaults" />]);

  it('names the stock controls before and after reaching the last page', async () => {
    const onNextPage = jest.fn();
    const onChange = jest.fn();
    render(
      <>
        <input aria-label="Before" />
        <Pagination
          aria-label="Article pages"
          total={2}
          withEdges
          onNextPage={onNextPage}
          onChange={onChange}
        />
        <input aria-label="After" />
      </>
    );

    expect(screen.getByRole('button', { name: 'First page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    screen.getByRole('textbox', { name: 'Before' }).focus();
    for (const name of ['1', '2', 'Next page', 'Last page']) {
      await userEvent.tab();
      expect(screen.getByRole('button', { name })).toHaveFocus();
    }

    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Next page' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onNextPage).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole('button', { name: '2' })).toHaveFocus();
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Last page' })).toBeDisabled();
    await userEvent.tab();
    expect(screen.getByRole('textbox', { name: 'After' })).toHaveFocus();
    for (const name of ['2', '1', 'Previous page', 'First page']) {
      await userEvent.tab({ shift: true });
      expect(screen.getByRole('button', { name })).toHaveFocus();
    }
  });

  it('names each compound control by its action without relying on its position', () => {
    render(
      <Pagination.Root total={5} defaultValue={3}>
        <Pagination.Last />
        <Pagination.Next />
        <Pagination.Previous />
        <Pagination.First />
        <Pagination.Control>Index</Pagination.Control>
      </Pagination.Root>
    );

    const controls = screen.getAllByRole('button');
    expect(controls[0]).toHaveAccessibleName('Last page');
    expect(controls[1]).toHaveAccessibleName('Next page');
    expect(controls[2]).toHaveAccessibleName('Previous page');
    expect(controls[3]).toHaveAccessibleName('First page');
    expect(controls[4]).toHaveAccessibleName('Index');
  });

  it('supports localized names and uses the default only for the omitted name', () => {
    render(
      <>
        <span id="forward">Suivante</span>
        <Pagination
          total={3}
          withEdges
          getControlProps={(control) =>
            ({
              first: { 'aria-label': 'Première' },
              previous: { title: 'Précédente' },
              next: { 'aria-labelledby': 'forward' },
              last: { 'aria-label': undefined, 'aria-describedby': 'end' },
            })[control]
          }
        />
        <span id="end">Fin de la liste</span>
      </>
    );

    expect(screen.getByRole('button', { name: 'Première' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Précédente' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('button', { name: 'Suivante' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('button', { name: 'Last page' })).toHaveAccessibleDescription(
      'Fin de la liste'
    );
  });

  it('respects direct and native names on compound controls', () => {
    render(
      <>
        <label htmlFor="first">Start of results</label>
        <span id="back">Back</span>
        <Pagination.Root total={3}>
          <Pagination.First id="first" />
          <Pagination.Previous aria-labelledby="back" />
          <Pagination.Next aria-label="More results" />
          <Pagination.Last title="End of results" />
        </Pagination.Root>
      </>
    );

    expect(screen.getByRole('button', { name: 'Start of results' })).not.toHaveAttribute(
      'aria-label'
    );
    expect(screen.getByRole('button', { name: 'Back' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('button', { name: 'More results' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'End of results' })).not.toHaveAttribute(
      'aria-label'
    );
  });

  it('respects native labels before hydration while naming unlabeled controls', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(
      <HeadlessMantineProvider>
        <label htmlFor="forward">Suivante</label>
        <Pagination.Root total={2}>
          <Pagination.Previous />
          <Pagination.Next id="forward" />
        </Pagination.Root>
      </HeadlessMantineProvider>
    );
    const [previous, next] = container.querySelectorAll('button');
    expect(next).toHaveAccessibleName('Suivante');
    expect(previous).toHaveAccessibleName('Previous page');
  });

  it('tracks wrapping labels and changes to a label target across renders', () => {
    const controls = (target: string) => (
      <Pagination.Root total={2}>
        <label>
          Back
          <Pagination.Previous />
        </label>
        <label htmlFor={target}>Continue</label>
        <Pagination.Next id="forward" />
      </Pagination.Root>
    );
    const { rerender } = render(controls('other'));
    expect(screen.getByRole('button', { name: 'Back' })).not.toHaveAttribute('aria-label');
    const button = screen.getByRole('button', { name: 'Next page' });
    button.focus();

    rerender(controls('forward'));
    expect(button).not.toHaveAttribute('aria-label');
    expect(button).toHaveAccessibleName('Continue');

    rerender(controls('other'));
    expect(button).toHaveAccessibleName('Next page');
    expect(button).toHaveFocus();
  });

  it('preserves control attributes and updates names without replacing the focused button', () => {
    const { rerender } = render(
      <Pagination.Root total={2} attributes={{ control: { 'aria-label': 'Avanti' } }}>
        <Pagination.Next />
      </Pagination.Root>
    );
    const button = screen.getByRole('button', { name: 'Avanti' });
    button.focus();

    rerender(
      <Pagination.Root total={2} attributes={{ control: { title: 'Continua' } }}>
        <Pagination.Next />
      </Pagination.Root>
    );
    expect(button).toHaveAccessibleName('Continua');
    expect(button).not.toHaveAttribute('aria-label');

    rerender(
      <Pagination.Root total={2}>
        <Pagination.Next />
      </Pagination.Root>
    );
    expect(button).toHaveAccessibleName('Next page');
    expect(button).toHaveFocus();
  });

  it('keeps names supplied by themed controls and button attributes', () => {
    render(
      <Pagination.Root total={2}>
        <Pagination.Previous />
        <Pagination.Next />
      </Pagination.Root>,
      {
        components: {
          PaginationPrevious: { defaultProps: { 'aria-label': 'Zurück' } },
          UnstyledButton: { defaultProps: { attributes: { root: { title: 'Weiter' } } } },
        },
      }
    );
    expect(screen.getByRole('button', { name: 'Zurück' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Weiter' })).not.toHaveAttribute('aria-label');
  });

  it('resolves button defaults once and renames the focused control in place', () => {
    const defaultProps = jest.fn((): { fz?: string; title?: string } => ({ fz: 'sm' }));
    const styles = jest.fn(() => ({}));
    const ref = createRef<HTMLButtonElement>();
    const next = () => (
      <Pagination.Root total={2}>
        <Pagination.Next ref={ref} />
      </Pagination.Root>
    );
    const { rerender } = render(next(), {
      components: { UnstyledButton: { defaultProps, styles } },
    });
    const button = screen.getByRole('button', { name: 'Next page' });
    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(defaultProps).toHaveBeenCalledTimes(1);
    expect(styles).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        fz: 'sm',
        children: expect.objectContaining({ type: PaginationNextIcon }),
      }),
      undefined
    );
    button.focus();

    defaultProps.mockReturnValue({ title: 'Weiter' });
    rerender(next());
    expect(button).not.toHaveAttribute('aria-label');
    expect(button).toHaveAccessibleName('Weiter');

    defaultProps.mockReturnValue({ title: '  ' });
    rerender(next());
    expect(button).toHaveAccessibleName('Next page');
    expect(button).toHaveFocus();
    expect(ref.current).toBe(button);
  });

  it('lets custom icons name the control and accepts an explicit name for a decorative icon', () => {
    const { rerender } = render(
      <Pagination
        total={2}
        previousIcon={() => <span>Anterior</span>}
        nextIcon={(props) => <svg {...props} role="img" aria-label="Siguiente" />}
      />
    );
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Siguiente' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('img', { name: 'Siguiente' })).toBeInTheDocument();

    rerender(
      <Pagination.Root total={2}>
        <Pagination.Next icon={() => <svg aria-hidden />} aria-label="Avanzar" />
      </Pagination.Root>
    );
    expect(screen.getByRole('button', { name: 'Avanzar' })).toBeEnabled();
  });

  it('leaves names provided by a custom root intact', () => {
    render(
      <Pagination.Root total={2}>
        <Pagination.Next
          renderRoot={(props) => <button type="button" title="Continue" {...props} />}
        />
      </Pagination.Root>
    );
    expect(screen.getByRole('button', { name: 'Continue' })).not.toHaveAttribute('aria-label');
  });
});
