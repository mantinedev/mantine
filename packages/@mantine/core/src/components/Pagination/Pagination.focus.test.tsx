import { useState } from 'react';
import { usePagination } from '@mantine/hooks';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Pagination } from './Pagination';

function getPage(page: number) {
  return screen.getByRole('button', { name: String(page) });
}

describe('@mantine/core/Pagination page focus', () => {
  it('returns to an available edge link when numbered pages are hidden', async () => {
    render(
      <Pagination
        total={2}
        withPages={false}
        getControlProps={(control) => ({ component: 'a', href: `#${control}` })}
      />
    );

    const next = screen.getByRole('link', { name: 'Next page' });
    next.focus();
    await userEvent.keyboard('{Enter}');
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link', { name: 'Previous page' })).toHaveFocus();
  });

  it.each([
    { from: 6, to: 5, key: '{Enter}', startValue: 1, total: 12 },
    { from: 6, to: 7, key: '[Space]', startValue: 1, total: 12 },
    { from: 5, to: 4, key: '{Enter}', startValue: 1, total: 12 },
    { from: 8, to: 9, key: '{Enter}', startValue: 1, total: 12 },
    { from: 11, to: 10, key: '{Enter}', startValue: 5, total: 19 },
  ])(
    'keeps repeated activation on page $to when the range shifts from page $from',
    async ({ from, to, key, startValue, total }) => {
      const onChange = jest.fn();
      render(
        <Pagination total={total} startValue={startValue} defaultValue={from} onChange={onChange} />
      );

      getPage(to).focus();
      await userEvent.keyboard(key);
      expect(getPage(to)).toHaveAttribute('aria-current', 'page');
      expect(getPage(to)).toHaveFocus();

      await userEvent.keyboard('{Enter}');
      expect(onChange.mock.calls).toEqual([[to], [to]]);
      expect(getPage(to)).toHaveFocus();
    }
  );

  it('keeps the requested page focused before and after a controlled update', async () => {
    const onChange = jest.fn();
    const { rerender } = render(<Pagination total={12} value={6} onChange={onChange} />);

    getPage(5).focus();
    await userEvent.keyboard('{Enter}{Enter}');
    expect(onChange.mock.calls).toEqual([[5], [5]]);
    expect(getPage(6)).toHaveAttribute('aria-current', 'page');
    expect(getPage(5)).toHaveFocus();

    rerender(<Pagination total={12} value={5} onChange={onChange} />);
    expect(getPage(5)).toHaveAttribute('aria-current', 'page');
    expect(getPage(5)).toHaveFocus();
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('preserves the focused sibling across external controller updates', () => {
    function Test({ page }: { page: number }) {
      const controller = usePagination({ total: 20, page, siblings: 2, boundaries: 2 });
      return (
        <Pagination.Root controller={controller}>
          <Pagination.Items />
        </Pagination.Root>
      );
    }

    const { rerender } = render(<Test page={10} />);
    getPage(8).focus();
    rerender(<Test page={8} />);
    expect(getPage(8)).toHaveFocus();

    rerender(<Test page={9} />);
    expect(getPage(9)).toHaveAttribute('aria-current', 'page');
    expect(getPage(8)).toHaveFocus();
  });

  it('respects custom link activation and tab order through a round trip', async () => {
    const onChange = jest.fn();
    function Test() {
      const [value, setValue] = useState(6);
      return (
        <Pagination
          total={12}
          withControls={false}
          value={value}
          onChange={onChange}
          getItemProps={(page) => ({
            component: 'a',
            href: `#page-${page}`,
            'aria-label': `Page ${page}`,
            onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
              event.preventDefault();
              setValue(page);
            },
          })}
        />
      );
    }

    render(<Test />);
    await userEvent.tab();
    for (const name of ['Page 5', 'Page 6']) {
      await userEvent.tab();
      expect(screen.getByRole('link', { name })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(screen.getByRole('link', { name })).toHaveFocus();
      expect(screen.getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
    }
    expect(onChange).not.toHaveBeenCalled();
  });

  it('respects focus moved by the change handler', async () => {
    render(
      <>
        <input aria-label="Search" />
        <Pagination
          total={12}
          defaultValue={6}
          onChange={() => screen.getByRole('textbox').focus()}
        />
      </>
    );

    getPage(5).focus();
    await userEvent.keyboard('{Enter}');
    expect(getPage(5)).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('textbox')).toHaveFocus();
  });
});
