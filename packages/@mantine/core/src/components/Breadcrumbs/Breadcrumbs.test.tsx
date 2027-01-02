import { useState } from 'react';
import { waitFor } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Anchor } from '../Anchor';
import { Breadcrumbs, BreadcrumbsProps, BreadcrumbsStylesNames } from './Breadcrumbs';

const defaultProps: BreadcrumbsProps = {
  children: [<div key="1">1</div>, <div key="2">2</div>, <div key="3">3</div>],
};

describe('@mantine/core/Breadcrumbs', () => {
  tests.itSupportsSystemProps<BreadcrumbsProps, BreadcrumbsStylesNames>({
    component: Breadcrumbs,
    props: defaultProps,
    varsResolver: true,
    children: true,
    displayName: '@mantine/core/Breadcrumbs',
    stylesApiSelectors: ['root', 'breadcrumb', 'separator'],
  });

  it('renders correct amount of children and separators', () => {
    const { container } = render(<Breadcrumbs {...defaultProps} />);
    expect(container.querySelectorAll('.mantine-Breadcrumbs-breadcrumb')).toHaveLength(3);
    expect(container.querySelectorAll('.mantine-Breadcrumbs-separator')).toHaveLength(2);
  });

  it('accepts separator from props', () => {
    render(<Breadcrumbs separator="test-separator" {...defaultProps} />);
    expect(screen.getAllByText('test-separator')).toHaveLength(2);
  });

  it('renders a nav element with a default aria-label', () => {
    const { container, rerender } = render(<Breadcrumbs {...defaultProps} />);
    const root = container.querySelector('.mantine-Breadcrumbs-root')!;
    expect(root.tagName).toBe('NAV');
    expect(root).toHaveAttribute('aria-label', 'Breadcrumbs');

    rerender(<Breadcrumbs {...defaultProps} aria-label="Test label" />);
    expect(container.querySelector('.mantine-Breadcrumbs-root')).toHaveAttribute(
      'aria-label',
      'Test label'
    );
  });

  it('hides separators from assistive technologies', () => {
    const { container } = render(<Breadcrumbs {...defaultProps} />);
    container.querySelectorAll('.mantine-Breadcrumbs-separator').forEach((separator) => {
      expect(separator).toHaveAttribute('aria-hidden', 'true');
    });
  });

  it('wraps non-element children with a breadcrumb element', () => {
    const { container } = render(
      <Breadcrumbs>
        first
        {2}
      </Breadcrumbs>
    );

    const breadcrumbs = container.querySelectorAll('.mantine-Breadcrumbs-breadcrumb');
    expect(breadcrumbs).toHaveLength(2);
    expect(breadcrumbs[0]).toHaveTextContent('first');
    expect(breadcrumbs[1]).toHaveTextContent('2');
  });

  it('supports React node separator', () => {
    const { container } = render(
      <Breadcrumbs {...defaultProps} separator={<span data-test-separator>-</span>} />
    );
    expect(container.querySelectorAll('[data-test-separator]')).toHaveLength(2);
  });

  it('allows to set child className', () => {
    render(
      <Breadcrumbs>
        <button type="button" className="test-class">
          test-label
        </button>
      </Breadcrumbs>
    );

    expect(screen.getByRole('button')).toHaveClass('test-class');
  });

  it('keeps link destinations and click handlers in the overflow menu', async () => {
    const handleClick = jest.fn((event: React.MouseEvent) => event.preventDefault());
    function RouterLink({ to, ...props }: React.ComponentProps<'a'> & { to: string }) {
      return <a href={to} {...props} />;
    }

    render(
      <Breadcrumbs collapse>
        <>
          <span>
            <a href="/home" target="_blank">
              Home
            </a>
          </span>
        </>
        <Anchor component={RouterLink} to="/docs" onClick={handleClick}>
          Docs
        </Anchor>
        <span aria-current="page">Current page</span>
      </Breadcrumbs>,
      { components: { OverflowList: { defaultProps: { maxVisibleItems: 1 } } } }
    );

    const trigger = screen.getByRole('button', { name: 'Show collapsed breadcrumbs' });
    await userEvent.click(trigger);
    const [docs, home] = screen.getAllByRole('menuitem');
    expect(docs.tagName).toBe('A');
    expect(docs).toHaveAttribute('href', '/docs');
    expect(home).toHaveAttribute('href', '/home');
    expect(home.tagName).toBe('A');
    expect(home).toHaveAttribute('target', '_blank');

    await userEvent.click(docs);
    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('returns to the revealed parent link when a keyboard preview removes the menu', async () => {
    const preview = jest.fn();
    function Trail() {
      const [revealed, setRevealed] = useState(false);
      return (
        <Breadcrumbs collapse minVisibleItems={revealed ? 3 : 1}>
          <a href="#home">Home</a>
          <Anchor
            href="#work"
            onClick={(event) => {
              event.preventDefault();
              preview();
              setRevealed(true);
            }}
          >
            Work
          </Anchor>
          <span aria-current="page">Atlas</span>
        </Breadcrumbs>
      );
    }

    const rect = jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue(new DOMRect(0, 0, 100, 20));
    try {
      render(<Trail />);
      await userEvent.tab();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('menuitem', { name: 'Work' })).toHaveFocus();
      await userEvent.keyboard('{Enter}');
      expect(preview).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Work' })).toHaveFocus();
      expect(screen.getByText('Atlas')).toHaveAttribute('aria-current', 'page');
    } finally {
      rect.mockRestore();
    }
  });

  it('keeps a non-interactive current page disabled when collapsing from the end', async () => {
    render(
      <Breadcrumbs collapse collapseFrom="end">
        <Anchor href="/home">Home</Anchor>
        <a href="/docs">Docs</a>
        <span aria-current="page">Current page</span>
      </Breadcrumbs>,
      { components: { OverflowList: { defaultProps: { maxVisibleItems: 1 } } } }
    );

    await userEvent.click(screen.getByRole('button', { name: 'Show collapsed breadcrumbs' }));
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/home');
    const [docs, current] = screen.getAllByRole('menuitem');
    expect(docs).toHaveAttribute('href', '/docs');
    expect(current).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Current page')).toHaveAttribute('aria-current', 'page');
  });
});
