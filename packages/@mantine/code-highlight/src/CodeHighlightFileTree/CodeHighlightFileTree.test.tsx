import { Activity } from 'react';
import { act, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { MantineProvider } from '@mantine/core';
import { mockMatchMedia, render, screen, tests, userEvent } from '@mantine-tests/core';
import {
  CodeHighlightFileTree,
  CodeHighlightFileTreeProps,
  CodeHighlightFileTreeStylesNames,
} from './CodeHighlightFileTree';

const files = [
  { fileName: 'Form.tsx', code: 'const form = 1', language: 'tsx' },
  { fileName: 'steps/Personal.tsx', code: 'const personal = 2', language: 'tsx' },
  { fileName: 'steps/Address.tsx', code: 'const address = 3', language: 'tsx' },
  { fileName: 'types.ts', code: 'const types = 4', language: 'tsx' },
];

function getTreeItem(name: string) {
  return screen.getByText(name).closest<HTMLElement>('[role="treeitem"]')!;
}

function queryTreeItem(name: string) {
  return screen.queryByText(name)?.closest('[role="treeitem"]') ?? null;
}

function getDisplayedCode(container: HTMLElement) {
  return container.querySelector('.mantine-CodeHighlightFileTree-code')?.textContent;
}

const defaultProps: CodeHighlightFileTreeProps = {
  code: files,
};

describe('@mantine/code-highlight/CodeHighlightFileTree', () => {
  tests.itSupportsSystemProps<CodeHighlightFileTreeProps, CodeHighlightFileTreeStylesNames>({
    component: CodeHighlightFileTree,
    props: defaultProps,
    polymorphic: true,
    providerStylesApi: false,
    displayName: '@mantine/code-highlight/CodeHighlightFileTree',
    stylesApiSelectors: [
      'root',
      'files',
      'tree',
      'node',
      'file',
      'folder',
      'chevron',
      'codeHighlight',
      'pre',
      'code',
      'control',
      'controls',
      'scrollarea',
      'showCodeButton',
    ],
  });

  it('uses file tree props for nested theme selectors on the server and after hydration', async () => {
    const ui = (
      <MantineProvider
        env="test"
        theme={{
          components: {
            CodeHighlightFileTree: CodeHighlightFileTree.extend({
              classNames: (_, props) => ({
                code: props.code.some((file) => file.pinned) ? 'has-pinned' : 'ordinary',
              }),
              styles: (_, props) => ({ code: { opacity: props.code.length === 1 ? 0.5 : 1 } }),
              vars: (_, props) => ({ root: { '--ch-tree-width': `${props.code.length}px` } }),
            }),
          },
        }}
      >
        <CodeHighlightFileTree
          code={[{ fileName: 'README.md', code: 'Hello', pinned: true }]}
          maxCollapsedHeight="12rem"
          classNames={{ code: 'direct-code' }}
          styles={{ code: { fontWeight: 600 } }}
          attributes={{ code: { 'data-testid': 'nested-code' } }}
        />
      </MantineProvider>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(ui);
    const code = container.querySelector('[data-testid="nested-code"]');
    expect(code).toHaveClass('has-pinned', 'direct-code');
    expect(code).toHaveStyle({ opacity: '0.5', fontWeight: '600' });
    expect(container.querySelector('.mantine-CodeHighlightFileTree-root')).toHaveStyle({
      '--ch-tree-width': '1px',
    });
    expect(container.querySelector('.mantine-CodeHighlightFileTree-codeHighlight')).toHaveStyle({
      '--ch-max-height': '12rem',
    });
    let root: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(container, ui);
    });
    try {
      expect(container.querySelector('[data-testid="nested-code"]')).toBe(code);
      expect(code).toHaveTextContent('Hello');
    } finally {
      act(() => root.unmount());
    }
  });

  it('renders folders and files as a tree with the first file active', () => {
    const { container } = render(<CodeHighlightFileTree code={files} />);

    expect(screen.getByRole('tree', { name: 'Files' })).toBeInTheDocument();
    expect(getTreeItem('steps')).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('treeitem').map((item) => item.textContent)).toStrictEqual([
      'stepsPersonal.tsxAddress.tsx',
      'Personal.tsx',
      'Address.tsx',
      'Form.tsx',
      'types.ts',
    ]);
    expect(getTreeItem('Form.tsx')).toHaveAttribute('aria-selected', 'true');
    expect(getDisplayedCode(container)).toBe('const form = 1');
  });

  it('changes displayed code when a file is clicked', async () => {
    const spy = jest.fn();
    const { container } = render(<CodeHighlightFileTree code={files} onActiveFileChange={spy} />);

    await userEvent.click(screen.getByText('Address.tsx'));
    expect(spy).toHaveBeenCalledWith('steps/Address.tsx');
    expect(getDisplayedCode(container)).toBe('const address = 3');
    expect(getTreeItem('Address.tsx')).toHaveAttribute('aria-selected', 'true');
    expect(getTreeItem('Form.tsx')).toHaveAttribute('aria-selected', 'false');
  });

  it('collapses and expands folders on click without changing the active file', async () => {
    const spy = jest.fn();
    const { container } = render(<CodeHighlightFileTree code={files} onActiveFileChange={spy} />);

    await userEvent.click(screen.getByText('steps'));
    expect(getTreeItem('steps')).toHaveAttribute('aria-expanded', 'false');
    expect(queryTreeItem('Address.tsx')).toBeNull();
    expect(spy).not.toHaveBeenCalled();
    expect(getDisplayedCode(container)).toBe('const form = 1');

    await userEvent.click(screen.getByText('steps'));
    expect(getTreeItem('Address.tsx')).toBeInTheDocument();
  });

  it('supports keyboard navigation and activation', async () => {
    const { container } = render(<CodeHighlightFileTree code={files} />);

    await userEvent.tab();
    expect(getTreeItem('Form.tsx')).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(getTreeItem('steps')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}');
    expect(getTreeItem('Personal.tsx')).toHaveFocus();
    expect(getDisplayedCode(container)).toBe('const form = 1');

    await userEvent.keyboard('{Enter}');
    expect(getDisplayedCode(container)).toBe('const personal = 2');

    await userEvent.keyboard('{End}');
    expect(getTreeItem('types.ts')).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(getDisplayedCode(container)).toBe('const types = 4');

    await userEvent.keyboard('{Home}{ArrowLeft}');
    expect(getTreeItem('steps')).toHaveAttribute('aria-expanded', 'false');
    expect(getDisplayedCode(container)).toBe('const types = 4');
  });

  it.each([false, true])(
    'keeps focus in the revealed code (withExpandButton=%s)',
    async (withExpandButton) => {
      const onActiveFileChange = jest.fn();
      const { container } = render(
        <CodeHighlightFileTree
          code={files}
          defaultExpanded={false}
          withExpandButton={withExpandButton}
          withCopyButton={false}
          onActiveFileChange={onActiveFileChange}
        />
      );
      const lower = screen.getByText('Expand code');
      lower.focus();
      await userEvent.keyboard('{Enter}');
      expect(lower).toHaveAttribute('data-hidden');
      const area = document.getElementById(lower.getAttribute('aria-controls')!)!;
      const target = withExpandButton
        ? screen.getByRole('button', { name: 'Collapse code' })
        : area.querySelector('[data-scrollarea-viewport]');
      expect(target).toHaveFocus();
      expect(getTreeItem('Form.tsx')).toHaveAttribute('aria-selected', 'true');
      expect(getDisplayedCode(container)).toBe(files[0].code);
      expect(onActiveFileChange).not.toHaveBeenCalled();
    }
  );

  it('keeps the upper toggle focused when collapsing and reopening the same preview', async () => {
    render(<CodeHighlightFileTree code={files} defaultExpanded={false} withExpandButton />);
    const lower = screen.getByText('Expand code');
    lower.focus();
    await userEvent.keyboard('{Enter}');
    const upper = screen.getByRole('button', { name: 'Collapse code' });
    expect(upper).toHaveAttribute('aria-controls', lower.getAttribute('aria-controls'));
    await userEvent.keyboard('{Enter}');
    expect(upper).toHaveFocus();
    expect(upper).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard('[Space]');
    expect(upper).toHaveFocus();
    expect(upper).toHaveAttribute('aria-expanded', 'true');
  });

  it('supports controlled activeFile', async () => {
    const spy = jest.fn();
    const { container, rerender } = render(
      <CodeHighlightFileTree code={files} activeFile="Form.tsx" onActiveFileChange={spy} />
    );

    await userEvent.click(screen.getByText('types.ts'));
    expect(spy).toHaveBeenCalledWith('types.ts');
    expect(getDisplayedCode(container)).toBe('const form = 1');

    rerender(<CodeHighlightFileTree code={files} activeFile="types.ts" onActiveFileChange={spy} />);
    expect(getDisplayedCode(container)).toBe('const types = 4');
    expect(getTreeItem('types.ts')).toHaveAttribute('aria-selected', 'true');
  });

  it('expands collapsed parents of the active file', () => {
    const { rerender } = render(
      <CodeHighlightFileTree code={files} defaultExpandedFolders={[]} activeFile="Form.tsx" />
    );
    expect(getTreeItem('steps')).toHaveAttribute('aria-expanded', 'false');

    rerender(
      <CodeHighlightFileTree
        code={files}
        defaultExpandedFolders={[]}
        activeFile="steps/Personal.tsx"
      />
    );
    expect(getTreeItem('steps')).toHaveAttribute('aria-expanded', 'true');
  });

  it.each([false, true])(
    'reveals the active file when its pinned state changes from %s',
    async (pinned) => {
      const view = (activeFile: string, isPinned: boolean, contents = 'App', hidden = false) => (
        <Activity mode={hidden ? 'hidden' : 'visible'}>
          <CodeHighlightFileTree
            code={[
              { fileName: 'README.md', code: 'Readme' },
              { fileName: 'src/App.ts', code: contents, pinned: isPinned },
              { fileName: 'src/util.ts', code: 'Utils', pinned: !pinned },
            ]}
            defaultExpandedFolders={[]}
            activeFile={activeFile}
          />
        </Activity>
      );
      const { rerender, container } = render(view('README.md', pinned));
      rerender(view('src/App.ts', pinned));
      expect(getTreeItem('App.ts')).toHaveAttribute('aria-selected', 'true');

      const source = screen.getByRole('tree', { name: pinned ? 'Pinned files' : 'Files' });
      await userEvent.click(within(source).getByText('src'));
      rerender(view('src/App.ts', pinned, 'Updated'));
      expect(queryTreeItem('App.ts')).toBeNull();
      expect(getDisplayedCode(container)).toBe('Updated');

      rerender(view('src/App.ts', !pinned));
      expect(
        screen.getByRole('tree', { name: pinned ? 'Files' : 'Pinned files' })
      ).toContainElement(getTreeItem('App.ts'));
      expect(getTreeItem('App.ts')).toHaveAttribute('aria-selected', 'true');

      rerender(view('src/App.ts', pinned, 'Updated', true));
      rerender(view('src/App.ts', pinned, 'Updated'));
      expect(
        screen.getByRole('tree', { name: pinned ? 'Pinned files' : 'Files' })
      ).toContainElement(getTreeItem('App.ts'));
    }
  );

  it('expands parents of the default active file on mount', () => {
    render(
      <CodeHighlightFileTree
        code={files}
        defaultExpandedFolders={[]}
        defaultActiveFile="steps/Address.tsx"
      />
    );
    expect(getTreeItem('steps')).toHaveAttribute('aria-expanded', 'true');
    expect(getTreeItem('Address.tsx')).toHaveAttribute('aria-selected', 'true');
  });

  it('falls back to the first file when the active file is missing', () => {
    const { container, rerender } = render(
      <CodeHighlightFileTree code={files} defaultActiveFile="types.ts" />
    );
    expect(getDisplayedCode(container)).toBe('const types = 4');

    rerender(<CodeHighlightFileTree code={files.slice(0, 2)} />);
    expect(getDisplayedCode(container)).toBe('const form = 1');
    expect(getTreeItem('Form.tsx')).toHaveAttribute('aria-selected', 'true');
  });

  it('renders folder icons from getFolderIcon instead of the chevron', async () => {
    const { container } = render(
      <CodeHighlightFileTree
        code={files}
        getFolderIcon={(path, expanded) => (
          <span data-testid={`folder-${path}`}>{expanded ? 'open' : 'closed'}</span>
        )}
      />
    );

    expect(container.querySelector('.mantine-CodeHighlightFileTree-chevron')).toBeNull();
    expect(screen.getByTestId('folder-steps')).toHaveTextContent('open');

    await userEvent.click(screen.getByText('steps'));
    expect(screen.getByTestId('folder-steps')).toHaveTextContent('closed');
  });

  it('only exposes the unpinned tree when it has files without remounting pinned rows', async () => {
    const pinned = { fileName: 'Notes.md', code: 'Notes', pinned: true };
    const regular = { fileName: 'Page.tsx', code: 'Page' };
    const { rerender } = render(<CodeHighlightFileTree code={[pinned]} />);
    expect(screen.queryByRole('tree', { name: 'Files' })).not.toBeInTheDocument();
    const notes = within(screen.getByRole('tree', { name: 'Pinned files' })).getByRole('treeitem');
    await userEvent.tab();
    expect(notes).toHaveFocus();

    rerender(<CodeHighlightFileTree code={[pinned, regular]} />);
    const filesTree = screen.getByRole('tree', { name: 'Files' });
    expect(within(filesTree).getByRole('treeitem')).toHaveTextContent('Page.tsx');
    expect(notes).toHaveFocus();

    rerender(<CodeHighlightFileTree code={[pinned]} />);
    expect(screen.queryByRole('tree', { name: 'Files' })).not.toBeInTheDocument();
    expect(notes).toHaveFocus();
  });

  it('renders nothing when code is empty', () => {
    const { container } = render(<CodeHighlightFileTree code={[]} />);
    expect(container.querySelector('.mantine-CodeHighlightFileTree-root')).toBeNull();
  });

  it('renders file icons from getFileIcon and code item icon', () => {
    render(
      <CodeHighlightFileTree
        code={[
          { fileName: 'a.tsx', code: '1', icon: <span data-testid="custom-icon" /> },
          { fileName: 'b.css', code: '2' },
        ]}
        getFileIcon={(fileName) => <span data-testid={`icon-${fileName}`} />}
      />
    );

    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
    expect(screen.getByTestId('icon-b.css')).toBeInTheDocument();
    expect(screen.queryByTestId('icon-a.tsx')).toBeNull();
  });

  describe('below breakpoint', () => {
    let matchMedia: ReturnType<typeof mockMatchMedia>;

    beforeEach(() => {
      matchMedia = mockMatchMedia(false, { filter: (query) => query.startsWith('(min-width') });
    });

    afterEach(() => {
      matchMedia.restore();
    });

    it('replaces the tree with a select', async () => {
      const { container } = render(<CodeHighlightFileTree code={files} />);

      expect(matchMedia.queries).toContain('(min-width: 48em)');
      expect(screen.queryByRole('tree')).toBeNull();
      const select = screen.getByRole('combobox', { name: 'Select file' });
      expect(select).toHaveValue('Form.tsx');

      await userEvent.click(select);
      await userEvent.click(screen.getByRole('option', { name: 'Address.tsx' }));
      expect(select).toHaveValue('Address.tsx');
      expect(getDisplayedCode(container)).toBe('const address = 3');
    });

    it('keeps one selectable directory group when files in it change pinned state', async () => {
      const view = (pinApp: boolean) => (
        <CodeHighlightFileTree
          code={[
            { fileName: 'src/App.ts', code: 'App', pinned: pinApp },
            { fileName: 'src/util.ts', code: 'Utils', pinned: !pinApp },
          ]}
        />
      );
      const { container, rerender } = render(view(true));
      const select = screen.getByRole('combobox');
      await userEvent.click(select);
      const group = screen.getByRole('group', { name: 'src' });
      expect(screen.getAllByRole('option').map((item) => item.textContent)).toEqual([
        'App.ts',
        'util.ts',
      ]);
      rerender(view(false));
      expect(screen.getByRole('group', { name: 'src' })).toBe(group);
      expect(screen.getAllByRole('option').map((item) => item.textContent)).toEqual([
        'util.ts',
        'App.ts',
      ]);
      await userEvent.click(screen.getByRole('option', { name: 'util.ts' }));
      expect(getDisplayedCode(container)).toBe('Utils');
      await userEvent.click(select);
      await userEvent.click(screen.getByRole('option', { name: 'App.ts' }));
      expect(getDisplayedCode(container)).toBe('App');
    });

    it('uses hideTreeBelow value in the media query', () => {
      render(<CodeHighlightFileTree code={files} hideTreeBelow={500} />);
      expect(matchMedia.queries).toContain('(min-width: 31.25em)');
    });

    it('expands the folder of a file selected while the tree was hidden', async () => {
      render(<CodeHighlightFileTree code={files} defaultExpandedFolders={[]} />);

      await userEvent.click(screen.getByRole('combobox', { name: 'Select file' }));
      await userEvent.click(screen.getByRole('option', { name: 'Personal.tsx' }));

      act(() => matchMedia.setMatches(true));
      expect(getTreeItem('steps')).toHaveAttribute('aria-expanded', 'true');
      expect(getTreeItem('Personal.tsx')).toHaveAttribute('aria-selected', 'true');
    });

    it('switches back to the tree when the viewport grows', () => {
      render(<CodeHighlightFileTree code={files} />);
      expect(screen.queryByRole('tree')).toBeNull();

      act(() => matchMedia.setMatches(true));
      expect(screen.getByRole('tree')).toBeInTheDocument();
    });
  });

  it('renders pinned files in a separate section above the file tree', async () => {
    const { container } = render(
      <CodeHighlightFileTree
        code={[
          { fileName: 'PROMPT.md', code: 'Build a form', language: 'markdown', pinned: true },
          ...files,
        ]}
      />
    );

    const trees = screen.getAllByRole('tree');
    expect(trees).toHaveLength(2);
    expect(trees[0]).toHaveAccessibleName('Pinned files');
    expect(trees[0]).toContainElement(getTreeItem('PROMPT.md'));
    expect(trees[1]).not.toContainElement(getTreeItem('PROMPT.md'));
    expect(trees[1]).toContainElement(getTreeItem('Form.tsx'));
    expect(container.querySelector('.mantine-CodeHighlightFileTree-pinned')).toBeInTheDocument();
    expect(getDisplayedCode(container)).toBe('Build a form');

    await userEvent.click(screen.getByText('types.ts'));
    expect(getDisplayedCode(container)).toBe('const types = 4');

    await userEvent.click(screen.getByText('PROMPT.md'));
    expect(getDisplayedCode(container)).toBe('Build a form');
  });

  it('sets --ch-tree-sticky-top from treeStickyTop prop', () => {
    const { container } = render(<CodeHighlightFileTree code={files} treeStickyTop={60} />);
    expect(container.querySelector('.mantine-CodeHighlightFileTree-root')).toHaveStyle({
      '--ch-tree-sticky-top': 'calc(3.75rem * var(--mantine-scale))',
    });
  });
});
