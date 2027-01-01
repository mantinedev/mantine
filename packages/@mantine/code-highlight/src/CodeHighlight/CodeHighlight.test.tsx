import { waitFor, within } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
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

  it('keeps the source accessible without reading the number column first', () => {
    const { container } = render(<CodeHighlight code={'first\nsecond'} withLineNumbers />);
    const numbers = container.querySelector('.mantine-CodeHighlight-lineNumbers');

    expect(numbers).toBeVisible();
    expect(numbers).toHaveTextContent('12');
    expect(numbers).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('code')).toHaveTextContent('first second');
  });

  it.each([
    { id: 'counter', 'data-testid': 'lines' },
    { className: 'counter', style: { color: 'gray' } },
    { 'aria-hidden': undefined },
  ])('keeps decorative line numbers hidden with %p', (lineNumbers) => {
    const { container } = render(
      <CodeHighlight {...defaultProps} withLineNumbers attributes={{ lineNumbers }} />
    );
    expect(container.querySelector('.mantine-CodeHighlight-lineNumbers')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
  });

  it('respects accessible line number attributes', () => {
    const { container, rerender } = render(
      <CodeHighlight
        {...defaultProps}
        withLineNumbers
        attributes={{ lineNumbers: { 'aria-hidden': false } }}
      />
    );
    const numbers = container.querySelector('.mantine-CodeHighlight-lineNumbers');
    expect(numbers).toHaveAttribute('aria-hidden', 'false');

    rerender(
      <CodeHighlight
        {...defaultProps}
        withLineNumbers
        attributes={{ lineNumbers: { role: 'group', 'aria-label': 'Zeilennummern' } }}
      />
    );
    expect(screen.getByRole('group', { name: 'Zeilennummern' })).toBe(numbers);

    rerender(
      <CodeHighlight
        {...defaultProps}
        withLineNumbers
        attributes={{ lineNumbers: { tabIndex: 0 } }}
      />
    );
    expect(numbers).not.toHaveAttribute('aria-hidden');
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

  it('shows the current action in the tooltip without repeating the expand button name', async () => {
    const { container } = render(
      <CodeHighlight {...defaultProps} withExpandButton withCopyButton={false} />
    );
    const button = getExpandControl(container);
    await userEvent.tab();
    expect(button).toHaveFocus();
    expect(screen.getByRole('tooltip')).toHaveTextContent('Expand code');
    expect(button).not.toHaveAccessibleDescription();

    await userEvent.keyboard('{Enter}');
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName('Collapse code');
    expect(screen.getByRole('tooltip')).toHaveTextContent('Collapse code');
    expect(button).not.toHaveAccessibleDescription();

    await userEvent.keyboard(' ');
    expect(button).toHaveAccessibleName('Expand code');
    expect(button).not.toHaveAccessibleDescription();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it('keeps help references on the localized expand control when its tooltip opens', async () => {
    render(
      <>
        <span id="language">TypeScript</span>
        <span id="source">Example</span>
        <CodeHighlight
          {...defaultProps}
          withExpandButton
          expandCodeLabel="Show source"
          collapseCodeLabel="Fold source"
          attributes={{ control: { 'aria-describedby': 'language source' } }}
        />
      </>
    );
    await userEvent.tab();
    const button = document.activeElement;
    expect(button).toHaveAccessibleName('Show source');
    expect(screen.getByRole('tooltip')).toHaveTextContent('Show source');
    expect(button).toHaveAccessibleDescription('TypeScript Example');
    await userEvent.keyboard('{Enter}');
    expect(button).toHaveAccessibleName('Fold source');
    expect(button).toHaveAttribute('aria-describedby', 'language source');
    await userEvent.tab();
    expect(document.activeElement).toHaveAccessibleDescription('TypeScript Example Copy');
  });

  it('retains the tooltip as a description when the control is named by other content', async () => {
    render(
      <>
        <span id="listing">Source listing</span>
        <CodeHighlight
          {...defaultProps}
          withExpandButton
          attributes={{ control: { 'aria-labelledby': 'listing' } }}
        />
      </>
    );
    await userEvent.tab();
    expect(document.activeElement).toHaveAccessibleName('Source listing');
    expect(document.activeElement).toHaveAccessibleDescription('Expand code');
  });

  it('uses the rendered name when button defaults are supplied by a function', async () => {
    const example = (named: boolean) => (
      <MantineProvider
        env="test"
        theme={{
          components: {
            ActionIcon: {
              defaultProps: () => (named ? { 'aria-labelledby': 'listing' } : { size: 'sm' }),
            },
          },
        }}
      >
        <span id="listing">Source listing</span>
        <CodeHighlight {...defaultProps} withExpandButton />
      </MantineProvider>
    );
    const { rerender } = render(example(false));
    await userEvent.tab();
    const button = document.activeElement;
    expect(screen.getByRole('tooltip')).toHaveTextContent('Expand code');
    expect(button).toHaveAccessibleName('Expand code');
    expect(button).not.toHaveAccessibleDescription();

    rerender(example(true));
    expect(button).toHaveFocus();
    expect(button).toHaveAccessibleName('Source listing');
    expect(button).toHaveAccessibleDescription('Expand code');
    rerender(example(false));
    expect(button).toHaveFocus();
    expect(button).not.toHaveAccessibleDescription();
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
