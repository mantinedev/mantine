import { render, screen, tests, userEvent } from '@mantine-tests/core';
import {
  CodeHighlightTabs,
  CodeHighlightTabsProps,
  CodeHighlightTabsStylesNames,
} from './CodeHighlightTabs';

const files = [
  { fileName: 'a.tsx', code: 'const a = 1', language: 'tsx' },
  { fileName: 'b.tsx', code: 'const b = 2', language: 'tsx' },
  { fileName: 'c.tsx', code: 'const c = 3', language: 'tsx' },
];

function getDisplayedCode(container: HTMLElement) {
  return container.querySelector('.mantine-CodeHighlightTabs-code')?.textContent;
}

const defaultProps: CodeHighlightTabsProps = {
  withCopyButton: true,
  defaultExpanded: false,
  code: [{ fileName: 'Demo.tsx', code: 'const a = 5', language: 'tsx' }],
};

describe('@mantine/code-highlight/CodeHighlightTabs', () => {
  tests.itSupportsSystemProps<CodeHighlightTabsProps, CodeHighlightTabsStylesNames>({
    component: CodeHighlightTabs,
    props: defaultProps,
    polymorphic: true,
    providerStylesApi: false,
    displayName: '@mantine/code-highlight/CodeHighlightTabs',
    stylesApiSelectors: [
      'root',
      'codeHighlight',
      'pre',
      'code',
      'control',
      'controls',
      'scrollarea',
      'showCodeButton',
    ],
  });

  it('uses tab props for nested theme selectors', () => {
    const { container } = render(<CodeHighlightTabs code={files} />, {
      components: {
        CodeHighlightTabs: CodeHighlightTabs.extend({
          classNames: (_, props) => ({
            code: props.code.some((file) => file.fileName === 'b.tsx') ? 'has-b' : 'no-b',
          }),
        }),
      },
    });
    expect(container.querySelector('code')).toHaveClass('has-b');
  });

  it('forwards withFirstLineIndentation to the code block', () => {
    const code = [{ fileName: 'Demo.tsx', code: '    first\nsecond\n', language: 'tsx' }];

    const { container: trimmed } = render(<CodeHighlightTabs code={code} />);
    expect(trimmed.querySelector('.mantine-CodeHighlightTabs-code')?.textContent).toBe(
      'first\nsecond'
    );

    const { container: indented } = render(
      <CodeHighlightTabs code={code} withFirstLineIndentation />
    );
    expect(indented.querySelector('.mantine-CodeHighlightTabs-code')?.textContent).toBe(
      '    first\nsecond'
    );
  });

  it('changes displayed code when a tab is clicked', async () => {
    const spy = jest.fn();
    const { container } = render(<CodeHighlightTabs code={files} onTabChange={spy} />);

    expect(screen.getByRole('tab', { name: 'a.tsx' })).toHaveAttribute('aria-selected', 'true');
    expect(getDisplayedCode(container)).toBe('const a = 1');

    await userEvent.click(screen.getByRole('tab', { name: 'b.tsx' }));
    expect(spy).toHaveBeenCalledWith(1);
    expect(getDisplayedCode(container)).toBe('const b = 2');
    expect(screen.getByRole('tab', { name: 'b.tsx' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'a.tsx' })).toHaveAttribute('aria-selected', 'false');
  });

  it('links tabs with the tab panel', () => {
    render(<CodeHighlightTabs code={files} defaultActiveTab={1} />);
    const tab = screen.getByRole('tab', { name: 'b.tsx' });
    const panel = screen.getByRole('tabpanel');

    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(tab).toHaveAttribute('aria-controls', panel.id);
    expect(panel).toHaveAttribute('aria-labelledby', tab.id);
  });

  it('supports roving tabindex and arrow keys navigation', async () => {
    const { container } = render(<CodeHighlightTabs code={files} />);
    const tabs = screen.getAllByRole('tab');

    expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);

    await userEvent.tab();
    expect(tabs[0]).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(tabs[1]).toHaveFocus();
    expect(getDisplayedCode(container)).toBe('const b = 2');
    expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);

    await userEvent.keyboard('{End}');
    expect(tabs[2]).toHaveFocus();

    await userEvent.keyboard('{ArrowRight}');
    expect(tabs[0]).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(tabs[2]).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(tabs[0]).toHaveFocus();
    expect(getDisplayedCode(container)).toBe('const a = 1');
  });

  it.each([false, true])(
    'waits for controlled expansion before moving focus (withExpandButton=%s)',
    async (withExpandButton) => {
      const onExpandedChange = jest.fn();
      const onTabChange = jest.fn();
      const view = (expanded: boolean) => (
        <CodeHighlightTabs
          code={files}
          defaultActiveTab={1}
          onTabChange={onTabChange}
          expanded={expanded}
          onExpandedChange={onExpandedChange}
          withExpandButton={withExpandButton}
          expandCodeLabel="Show source"
          collapseCodeLabel="Fold source"
        />
      );
      const { rerender } = render(view(false));
      const panel = screen.getByRole('tabpanel', { name: 'b.tsx' });
      const lower = screen.getByText('Show source');
      lower.focus();
      await userEvent.keyboard('[Space]');
      expect(onExpandedChange).toHaveBeenCalledTimes(1);
      expect(onExpandedChange).toHaveBeenCalledWith(true);
      expect(lower).toHaveFocus();
      expect(lower).toHaveAttribute('aria-expanded', 'false');

      rerender(view(true));
      expect(lower).toHaveAttribute('data-hidden');
      const target = withExpandButton
        ? screen.getByRole('button', { name: 'Fold source' })
        : panel.querySelector('[data-scrollarea-viewport]');
      expect(target).toHaveFocus();
      expect(panel).toHaveAccessibleName('b.tsx');
      expect(panel).toHaveTextContent(files[1].code);
      expect(onTabChange).not.toHaveBeenCalled();
    }
  );

  it('supports controlled activeTab', async () => {
    const spy = jest.fn();
    const { container, rerender } = render(
      <CodeHighlightTabs code={files} activeTab={0} onTabChange={spy} />
    );

    await userEvent.click(screen.getByRole('tab', { name: 'c.tsx' }));
    expect(spy).toHaveBeenCalledWith(2);
    expect(getDisplayedCode(container)).toBe('const a = 1');

    rerender(<CodeHighlightTabs code={files} activeTab={2} onTabChange={spy} />);
    expect(getDisplayedCode(container)).toBe('const c = 3');
  });

  it('clamps active tab when code shrinks', () => {
    const { container, rerender } = render(<CodeHighlightTabs code={files} defaultActiveTab={2} />);
    expect(getDisplayedCode(container)).toBe('const c = 3');

    rerender(<CodeHighlightTabs code={files.slice(0, 2)} />);
    expect(getDisplayedCode(container)).toBe('const b = 2');
    expect(screen.getByRole('tab', { name: 'b.tsx' })).toHaveAttribute('aria-selected', 'true');
  });

  it('activates the first tab when files arrive after empty code', () => {
    const { container, rerender } = render(<CodeHighlightTabs code={[]} />);
    expect(container.querySelector('.mantine-CodeHighlightTabs-root')).toBeNull();

    rerender(<CodeHighlightTabs code={files} />);
    expect(getDisplayedCode(container)).toBe('const a = 1');
    expect(screen.getByRole('tab', { name: 'a.tsx' })).toHaveAttribute('aria-selected', 'true');
  });

  it('names the selected panel from the file tab when filenames are missing or repeated', async () => {
    const onTabChange = jest.fn();
    const { rerender } = render(
      <CodeHighlightTabs
        onTabChange={onTabChange}
        code={[
          { fileName: 'a.tsx', code: '1' },
          { fileName: 'a.tsx', code: '2' },
          { code: '3' },
          { fileName: '  ', code: '4' },
        ]}
      />
    );

    expect(screen.getByRole('tablist')).toHaveAccessibleName('Files');
    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(4);
    expect(screen.getAllByRole('tab', { name: 'a.tsx' })).toHaveLength(2);
    expect(tabs[0].id).not.toBe(tabs[1].id);
    expect(tabs[2]).toHaveAccessibleName('File 3');
    expect(tabs[2].textContent).toBe('');
    expect(tabs[3]).toHaveAccessibleName('File 4');

    const panel = screen.getByRole('tabpanel');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(tabs[3]).toHaveFocus();
    expect(panel).toHaveAccessibleName('File 4');
    await userEvent.keyboard('{ArrowLeft}');
    expect(tabs[2]).toHaveFocus();
    expect(panel).toHaveAccessibleName('File 3');
    expect(panel).toHaveAttribute('aria-labelledby', tabs[2].id);
    expect(onTabChange.mock.calls).toEqual([[3], [2]]);

    rerender(<CodeHighlightTabs code={files} />);
    expect(tabs[2]).toHaveFocus();
    expect(panel).toHaveAccessibleName('c.tsx');
    expect(tabs[2]).not.toHaveAttribute('aria-label');
  });

  it('preserves authored file and list names and icon content', () => {
    const { rerender } = render(
      <CodeHighlightTabs
        code={[{ code: 'Source' }]}
        attributes={{ files: { title: 'Archivos' }, file: { title: 'Ejemplo' } }}
      />
    );
    expect(screen.getByRole('tablist')).toHaveAccessibleName('Archivos');
    expect(screen.getByRole('tab')).toHaveAccessibleName('Ejemplo');

    rerender(
      <CodeHighlightTabs
        code={[{ code: 'Source' }]}
        attributes={{ files: { 'aria-label': 'Sources' }, file: { 'aria-label': 'Exemple' } }}
      />
    );
    expect(screen.getByRole('tablist')).toHaveAccessibleName('Sources');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Exemple');

    rerender(<CodeHighlightTabs code={[{ code: 'Source', icon: <span>Index</span> }]} />);
    expect(screen.getByRole('tab')).toHaveAccessibleName('Index');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('Index');
  });

  it('keeps a file name provided by the themed button', () => {
    render(<CodeHighlightTabs code={[{ code: 'Source' }]} />, {
      components: { UnstyledButton: { defaultProps: { 'aria-label': 'Configuration' } } },
    });
    expect(screen.getByRole('tab')).toHaveAccessibleName('Configuration');
  });

  it('names files with decorative icons and preserves names from generated icons', async () => {
    render(
      <CodeHighlightTabs
        getFileIcon={(name) => (name === ' ' ? null : <span role="img" aria-label="Archive" />)}
        code={[
          { code: '1', icon: <svg aria-hidden="true" /> },
          { code: '2', fileName: ' ' },
          { code: '3', fileName: '  ' },
          { code: '4', icon: <span /> },
        ]}
      />
    );
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAccessibleName('File 1');
    expect(tabs[1]).toHaveAccessibleName('File 2');
    expect(tabs[2]).toHaveAccessibleName('Archive');
    expect(tabs[3]).toHaveAccessibleName('File 4');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('File 2');
  });

  it('keeps the fallback names when optional labels are undefined', () => {
    render(
      <CodeHighlightTabs
        code={[{ code: '1' }]}
        attributes={{ file: { 'aria-label': undefined }, files: { 'aria-label': undefined } }}
      />
    );
    expect(screen.getByRole('tablist')).toHaveAccessibleName('Files');
    expect(screen.getByRole('tab')).toHaveAccessibleName('File 1');
    expect(screen.getByRole('tabpanel')).toHaveAccessibleName('File 1');
  });

  it('does not request an extra icon when activating the selected file', async () => {
    const getFileIcon = jest.fn(() => <span>Archive</span>);
    render(
      <CodeHighlightTabs
        code={[
          { fileName: 'Index', code: '1' },
          { fileName: ' ', code: '2' },
        ]}
        getFileIcon={getFileIcon}
      />
    );
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Archive' })).toHaveFocus();
    getFileIcon.mockClear();
    await userEvent.keyboard('{Enter}');
    expect(getFileIcon).not.toHaveBeenCalled();
  });
});
