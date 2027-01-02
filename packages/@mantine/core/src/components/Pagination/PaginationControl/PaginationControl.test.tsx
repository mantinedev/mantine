import { fireEvent } from '@testing-library/react';
import { createContextContainer, render, screen, tests, userEvent } from '@mantine-tests/core';
import { UnstyledButton } from '../../UnstyledButton';
import { Pagination } from '../Pagination';
import { PaginationRoot } from '../PaginationRoot/PaginationRoot';
import {
  PaginationControl,
  PaginationControlProps,
  PaginationControlStylesNames,
} from './PaginationControl';

const TestContainer = createContextContainer(PaginationControl, PaginationRoot, { total: 10 });

const defaultProps: PaginationControlProps = {};

describe('@mantine/core/PaginationControl', () => {
  tests.itSupportsSystemProps<PaginationControlProps, PaginationControlStylesNames>({
    component: TestContainer,
    props: defaultProps,
    displayName: '@mantine/core/PaginationControl',
    stylesApiSelectors: ['control'],
    stylesApiName: 'Pagination',
    compound: true,
    providerStylesApi: false,
    selector: '.mantine-Pagination-control',
  });

  tests.itThrowsContextError({
    component: PaginationControl,
    props: defaultProps,
    error: 'Pagination.Root component was not found in tree',
  });

  it('has data-active attribute when active prop is set', () => {
    const { rerender } = render(<TestContainer {...defaultProps} active={false} />);
    expect(screen.getByRole('button')).not.toHaveAttribute('data-active');

    rerender(<TestContainer {...defaultProps} active />);
    expect(screen.getByRole('button')).toHaveAttribute('data-active');
  });

  it('has data-disabled attribute when disabled prop is set', () => {
    const { rerender } = render(<TestContainer {...defaultProps} disabled={false} />);
    expect(screen.getByRole('button')).not.toHaveAttribute('data-disabled');

    rerender(<TestContainer {...defaultProps} disabled />);
    expect(screen.getByRole('button')).toHaveAttribute('data-disabled');
  });

  it('skips disabled page links and restores their destinations when enabled', async () => {
    const onChange = jest.fn();
    const onClick = jest.fn((event: React.MouseEvent) => event.preventDefault());
    const pages = (disabled: boolean) => (
      <>
        <Pagination
          total={3}
          withControls={false}
          defaultValue={2}
          disabled={disabled}
          onChange={onChange}
          getItemProps={(page) => ({
            component: 'a',
            href: `#page-${page}`,
            ...(page === 1 && { onClick, tabIndex: 0, disabled: false }),
          })}
        />
        <button type="button">After</button>
      </>
    );

    const { rerender } = render(pages(true));
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
    const first = screen.getByRole('link', { name: '1' });
    expect(first).not.toHaveAttribute('disabled');
    expect(first).toHaveAttribute('aria-disabled', 'true');
    expect(first).not.toHaveAttribute('href');
    expect(screen.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(first);
    fireEvent.click(screen.getByRole('link', { name: '3' }));
    expect(onClick).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();

    rerender(pages(false));
    expect(first).toHaveAttribute('href', '#page-1');
    expect(first).not.toHaveAttribute('aria-disabled');
    first.focus();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('removes themed destinations and click handlers only from disabled pagination links', () => {
    const onChange = jest.fn();
    const onClick = jest.fn((event: React.MouseEvent) => event.preventDefault());
    const onClickCapture = jest.fn();
    render(
      <>
        <Pagination.Root total={3} onChange={onChange}>
          <Pagination.Previous component="a" />
          <Pagination.Control disabled>Index</Pagination.Control>
          <Pagination.Next component="a" href="#next" aria-label="Next" />
        </Pagination.Root>
        <UnstyledButton>Related</UnstyledButton>
      </>,
      {
        components: {
          UnstyledButton: {
            defaultProps: () => ({ component: 'a', href: '#related', onClick, onClickCapture }),
          },
        },
      }
    );
    for (const name of ['Previous page', 'Index']) {
      const link = screen.getByRole('link', { name });
      expect(link).toHaveAttribute('aria-disabled', 'true');
      expect(link).toHaveAttribute('tabindex', '-1');
      expect(link).not.toHaveAttribute('href');
      fireEvent.click(link);
    }
    expect(onChange).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
    expect(onClickCapture).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute('href', '#next');
    const related = screen.getByRole('link', { name: 'Related' });
    expect(related).toHaveAttribute('href', '#related');
    fireEvent.click(related);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClickCapture).toHaveBeenCalledTimes(1);
  });
});
