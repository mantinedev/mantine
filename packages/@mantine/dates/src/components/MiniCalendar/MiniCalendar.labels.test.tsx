import 'dayjs/locale/fr';
import { UnstyledButton } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { MiniCalendar } from './MiniCalendar';

describe('@mantine/dates/MiniCalendar control names', () => {
  it('keeps stable range names when paging a non-week interval to a limit', async () => {
    render(<MiniCalendar defaultDate="2032-02-28" numberOfDays={3} maxDate="2032-03-04" />);
    expect(screen.getByRole('button', { name: 'Previous range' })).toBeEnabled();
    await userEvent.click(screen.getByRole('button', { name: 'Next range' }));
    expect(screen.getByRole('button', { name: '2 March 2032' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next range' })).toBeDisabled();
  });

  it('keeps custom text, handlers and translated theme labels alongside localized days', async () => {
    const onClick = jest.fn();
    render(
      <MiniCalendar
        locale="fr"
        defaultDate="2032-02-28"
        previousControlProps={{ children: 'Retour', onClick }}
      />,
      {
        components: {
          MiniCalendar: MiniCalendar.extend({
            defaultProps: { nextControlProps: { 'aria-label': 'Dates suivantes' } },
          }),
        },
      }
    );
    await userEvent.click(screen.getByRole('button', { name: 'Retour' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '28 février 2032' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Dates suivantes' })).toBeEnabled();
  });

  it('leaves title and external names alone and preserves the final control attribute spread', () => {
    const { rerender } = render(
      <>
        <span id="more">Later dates</span>
        <MiniCalendar
          previousControlProps={{ title: 'Earlier dates' }}
          nextControlProps={{ 'aria-labelledby': 'more' }}
        />
      </>
    );
    expect(screen.getByRole('button', { name: 'Earlier dates' })).not.toHaveAttribute('aria-label');
    expect(screen.getByRole('button', { name: 'Later dates' })).not.toHaveAttribute('aria-label');

    rerender(
      <MiniCalendar
        previousControlProps={{ 'aria-label': 'Back' }}
        attributes={{ control: { 'aria-label': 'Browse dates' } }}
      />
    );
    expect(screen.getAllByRole('button', { name: 'Browse dates' })).toHaveLength(2);
  });

  it('keeps names supplied by the underlying button theme', () => {
    render(<MiniCalendar />, {
      components: {
        UnstyledButton: UnstyledButton.extend({
          defaultProps: { attributes: { root: { 'aria-label': 'Browse dates' } } },
        }),
      },
    });
    expect(screen.getAllByRole('button', { name: 'Browse dates' })).toHaveLength(2);
  });
});
