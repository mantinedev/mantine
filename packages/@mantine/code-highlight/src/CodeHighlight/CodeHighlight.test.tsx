import { waitFor, within } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { CodeHighlight, CodeHighlightProps, CodeHighlightStylesNames } from './CodeHighlight';

function getExpandControl(container: HTMLElement) {
  return within(container.querySelector<HTMLElement>('.mantine-CodeHighlight-controls')!).getByRole(
    'button',
    { name: 'Expand code' }
  );
}

const defaultProps: CodeHighlightProps = {
  withCopyButton: true,
  code: 'const a = 5',
  language: 'tsx',
  defaultExpanded: false,
};

describe('@mantine/code-highlight/CodeHighlight', () => {
  tests.itSupportsSystemProps<CodeHighlightProps, CodeHighlightStylesNames>({
    component: CodeHighlight,
    props: defaultProps,
    varsResolver: true,
    polymorphic: true,
    selector: '.mantine-CodeHighlight-codeHighlight',
    displayName: '@mantine/code-highlight/CodeHighlight',
    stylesApiSelectors: [
      'codeHighlight',
      'pre',
      'code',
      'control',
      'controls',
      'scrollarea',
      'showCodeButton',
    ],
  });

  it('trims the code by default', () => {
    const { container } = render(
      <CodeHighlight {...defaultProps} code={'    first\nsecond\n'} withLineNumbers />
    );

    expect(container.querySelector('.mantine-CodeHighlight-code')?.textContent).toBe(
      'first\nsecond'
    );
    expect(container.querySelectorAll('.mantine-CodeHighlight-lineNumbers > div')).toHaveLength(2);
  });

  it('keeps indentation of the first line with withFirstLineIndentation prop', () => {
    const { container } = render(
      <CodeHighlight
        {...defaultProps}
        code={'    first\nsecond\n'}
        withFirstLineIndentation
        withLineNumbers
      />
    );

    expect(container.querySelector('.mantine-CodeHighlight-code')?.textContent).toBe(
      '    first\nsecond'
    );
    expect(container.querySelectorAll('.mantine-CodeHighlight-lineNumbers > div')).toHaveLength(2);
  });

  it('strips blank lines at the start with withFirstLineIndentation prop', () => {
    const { container } = render(
      <CodeHighlight
        {...defaultProps}
        code={'  \n\n    first\nsecond\n  '}
        withFirstLineIndentation
        withLineNumbers
      />
    );

    expect(container.querySelector('.mantine-CodeHighlight-code')?.textContent).toBe(
      '    first\nsecond'
    );
    expect(container.querySelectorAll('.mantine-CodeHighlight-lineNumbers > div')).toHaveLength(2);
  });

  it('copies normalized code and switches to copiedLabel', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
      writable: true,
    });

    render(
      <CodeHighlight
        {...defaultProps}
        code={'  const a = 5;\n'}
        copyLabel="Copier"
        copiedLabel="Copié"
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Copier' }));
    expect(writeText).toHaveBeenCalledWith('const a = 5;');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copié' })).toBeInTheDocument());

    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
      writable: true,
    });
  });

  it('toggles collapsed state with the expand button in uncontrolled mode', async () => {
    const spy = jest.fn();
    const { container } = render(
      <CodeHighlight {...defaultProps} withExpandButton onExpandedChange={spy} />
    );
    const scrollarea = container.querySelector('.mantine-CodeHighlight-scrollarea')!;
    const expandButton = getExpandControl(container);

    expect(scrollarea).toHaveAttribute('data-collapsed');
    expect(expandButton).toHaveAttribute('aria-expanded', 'false');
    expect(expandButton).toHaveAttribute('aria-controls', scrollarea.id);

    await userEvent.click(expandButton);
    expect(spy).toHaveBeenLastCalledWith(true);
    expect(scrollarea).not.toHaveAttribute('data-collapsed');
    expect(screen.getByRole('button', { name: 'Collapse code' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    await userEvent.click(screen.getByRole('button', { name: 'Collapse code' }));
    expect(spy).toHaveBeenLastCalledWith(false);
    expect(scrollarea).toHaveAttribute('data-collapsed');
  });

  it('expands on pointer click without moving focus to the code', async () => {
    const { container } = render(<CodeHighlight {...defaultProps} />);
    const showCodeButton = container.querySelector('.mantine-CodeHighlight-showCodeButton')!;
    expect(showCodeButton).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(showCodeButton);
    expect(container.querySelector('.mantine-CodeHighlight-scrollarea')).not.toHaveAttribute(
      'data-collapsed'
    );
    expect(showCodeButton).toHaveAttribute('aria-expanded', 'true');
    expect(container.querySelector('[data-scrollarea-viewport]')).not.toHaveFocus();
  });

  it('makes the revealed viewport focusable only for the handoff', async () => {
    const onExpandedChange = jest.fn();
    const { container } = render(
      <>
        <CodeHighlight
          {...defaultProps}
          withCopyButton={false}
          onExpandedChange={onExpandedChange}
        />
        <button type="button">After</button>
      </>
    );
    const lower = screen.getByRole('button', { name: 'Expand code' });
    const viewport = container.querySelector('[data-scrollarea-viewport]')!;

    await userEvent.tab();
    expect(lower).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(onExpandedChange).toHaveBeenCalledTimes(1);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(lower).toHaveAttribute('data-hidden');
    expect(viewport).toHaveFocus();
    expect(viewport).toHaveAttribute('tabindex', '-1');

    screen.getByRole('button', { name: 'After' }).focus();
    expect(viewport).not.toHaveAttribute('tabindex');
  });

  it('respects a viewport tab index provided by the author', async () => {
    const { container } = render(
      <CodeHighlight
        {...defaultProps}
        attributes={{ scrollarea: { viewportProps: { tabIndex: 0 } } }}
      />
    );
    const viewport = container.querySelector<HTMLElement>('[data-scrollarea-viewport]')!;
    screen.getByRole('button', { name: 'Expand code' }).focus();
    await userEvent.keyboard('[Space]');
    expect(viewport).toHaveFocus();
    viewport.blur();
    expect(viewport).toHaveAttribute('tabindex', '0');
  });

  it('preserves focus moved by onExpandedChange', async () => {
    const onBlur = jest.fn();
    render(
      <>
        <CodeHighlight
          {...defaultProps}
          attributes={{ showCodeButton: { onBlur } }}
          onExpandedChange={() => screen.getByRole('button', { name: 'After' }).focus()}
        />
        <button type="button">After</button>
      </>
    );
    const lower = screen.getByRole('button', { name: 'Expand code' });
    lower.focus();
    await userEvent.keyboard('{Enter}');
    expect(lower).toHaveAttribute('data-hidden');
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
  });

  it('cancels a pending handoff when focus leaves before controlled expansion', async () => {
    const view = (expanded: boolean) => (
      <>
        <CodeHighlight {...defaultProps} expanded={expanded} withExpandButton />
        <button type="button">After</button>
      </>
    );
    const { rerender } = render(view(false));
    const lower = screen.getByText('Expand code');
    lower.focus();
    await userEvent.keyboard('[Space]');
    expect(lower).toHaveFocus();
    expect(lower).toHaveAttribute('aria-expanded', 'false');

    await userEvent.tab();
    const after = screen.getByRole('button', { name: 'After' });
    expect(after).toHaveFocus();
    rerender(view(true));
    expect(lower).toHaveAttribute('data-hidden');
    expect(after).toHaveFocus();
  });

  it('supports controlled expanded state', async () => {
    const spy = jest.fn();
    const { container, rerender } = render(
      <CodeHighlight {...defaultProps} withExpandButton expanded={false} onExpandedChange={spy} />
    );

    await userEvent.click(getExpandControl(container));
    expect(spy).toHaveBeenCalledWith(true);
    expect(container.querySelector('.mantine-CodeHighlight-scrollarea')).toHaveAttribute(
      'data-collapsed'
    );

    rerender(<CodeHighlight {...defaultProps} withExpandButton expanded onExpandedChange={spy} />);
    expect(container.querySelector('.mantine-CodeHighlight-scrollarea')).not.toHaveAttribute(
      'data-collapsed'
    );
  });
});
