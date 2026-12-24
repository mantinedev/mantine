#!/usr/bin/env python3
"""Check Mantine docs pages and demos for mechanical documentation mistakes.

Usage (from the monorepo root):
  check_docs.py                 check docs pages changed in the working tree
  check_docs.py path/a.mdx ...  check specific files

Checks:
  text-after-demo   text after a <Demo /> that does not introduce another demo or code block
  adjacent-demos    two <Demo /> in a row without <br /> between them
  h3-heading        ### or deeper heading in a documentation page (use ## only)
  pipe-table        markdown pipe table (not rendered by the docs pipeline)
  kbd-tag           unstyled keyboard key tag instead of inline code
  datatable-backtick  backticks inside a <DataTable /> string cell (displayed literally)
  options-table     typed options documented as a name/type table instead of an interface
  jsx-brace         bare { } inside a <code> element, breaks the MDX build (wrap in {'...'})
  long-sentence     prose sentence longer than 30 words
  link-dense        prose paragraph with more than two links
  code-in-link      inline code used as part of a prose link label
  long-bullet       changelog list item longer than 200 characters
  collapsed-demo    demo code must remain expanded by default
  search-empty      searchable DataGrid demos need a minimum height and an empty state
  dedicated-guide   DataGrid feature pages repeat a dedicated guide section
"""
import re
import subprocess
import sys

PAGES = ('apps/mantine.dev/src/pages', 'apps/help.mantine.dev/src/pages')
DEMOS = ('packages/@docs/demos/src/demos', 'apps/help.mantine.dev/src/demos')
CONTENT_JSX = ('<DataTable', '<KeyboardEventsTable', '<InstallScript', '<NpmScript')
FENCE = re.compile(r' {0,3}(`{3,}|~{3,})')
TEMPLATE = re.compile(r'`(?:[^`\\]|\\.)*`', re.S)
COLLAPSED = re.compile(r'\bdefaultExpanded\s*:\s*false\b')
COLLAPSED_MESSAGE = 'keep demo code expanded; remove defaultExpanded: false'


def changed_files():
    out = subprocess.run(
        ['git', 'status', '--porcelain', '-z', '--no-renames', '--untracked-files=all', '--', *PAGES, *DEMOS],
        capture_output=True, text=True, check=True,
    ).stdout
    files = []
    for entry in out.split('\0'):
        if 'D' in entry[:2]:
            continue
        path = entry[3:]
        if path.endswith('.mdx') or (path.endswith('.tsx') and '.demo.' in path):
            files.append(path)
    return files


def tokenize(lines):
    """Yield (kind, first_line_number, text) for heading, demo, code, table, jsx, text."""
    i = 0
    while i < len(lines):
        line = lines[i]
        if not line.strip():
            i += 1
        elif fence := FENCE.match(line):
            start = i
            i += 1
            while i < len(lines) and not lines[i].lstrip().startswith(fence.group(1)):
                i += 1
            i += 1
            yield ('code', start + 1, '')
        elif line.startswith('#'):
            yield ('heading', i + 1, line)
            i += 1
        elif line.startswith('<Demo'):
            start = i
            while i < len(lines) and not re.search(r'/>\s*$', lines[i]) and lines[i].strip():
                i += 1
            i += 1
            yield ('demo', start + 1, '\n'.join(lines[start:i]))
        elif re.match(r'<[A-Z]', line):
            start = i
            while i < len(lines) and not re.search(r'/>\s*$', lines[i]) and lines[i].strip():
                i += 1
            i += 1
            kind = 'table' if line.startswith(CONTENT_JSX) else 'jsx'
            yield (kind, start + 1, '\n'.join(lines[start:i]))
        elif re.match(r'(import|export) ', line):
            while i < len(lines) and lines[i].strip() and not lines[i].rstrip().endswith(';'):
                i += 1
            i += 1
        else:
            start = i
            i += 1
            while i < len(lines) and lines[i].strip() and not lines[i].startswith(('#', '<')) and not FENCE.match(lines[i]):
                i += 1
            yield ('text', start + 1, '\n'.join(lines[start:i]))


def check_demo(path, source):
    hits = []
    if path.endswith('/DataGridFeatureDemo/DataGridFeatureDemo.tsx'):
        return hits

    for match in COLLAPSED.finditer(source):
        hits.append((source.count('\n', 0, match.start()) + 1, 'collapsed-demo', COLLAPSED_MESSAGE))

    if '/demos/data-grid/' in path:
        def check_grid(code, start):
            search = re.search(
                r'\bwithGlobalFilter\s*:\s*true\b|<DataGrid\.GlobalFilter\b|[{,]\s*globalFilter\s*[:,}]',
                code,
            )
            if search and not (re.search(r'\b(?:minHeight|height)\s*=', code)
                               and re.search(r'\bemptyState\s*=|getFilterEmptyStateProps\(', code)):
                line = start + code.count('\n', 0, search.start())
                hits.append((line, 'search-empty', 'set a grid height or minHeight and show a no-results message'))

        for sample in TEMPLATE.finditer(source):
            check_grid(sample.group(), source.count('\n', 0, sample.start()) + 1)
        rendered = TEMPLATE.sub(lambda match: '\n' * match.group().count('\n'), source)
        check_grid(rendered, 1)

    return hits


def check_file(path):
    with open(path, encoding='utf-8') as f:
        source = f.read()

    if path.endswith('.tsx'):
        return check_demo(path, source)

    hits = []
    tokens = list(tokenize(source.split('\n')))
    detail_page = not ('/pages/changelog/' in path or '/pages/guides/' in path
                       or path.endswith(('/package.mdx', '/data-grid/getting-started.mdx')))
    if re.search(r'/pages/(core|dates)/', path):
        def positions(pattern):
            return [n for kind, n, text in tokens if kind in ('heading', 'jsx', 'demo') and re.match(pattern, text, re.I)]

        for pattern, anchor, message in (
            (r'## (?:Uncontrolled|.+ with uncontrolled forms)$', r'<GetElementRef\b|## Get (?:input ref|refs\b.*)$', 'put uncontrolled forms after the ref section'),
            (r'## Loading state$', r'## (?:Error state|error prop)$', 'put loading after the error state'),
            (r'## Clearable$|<ClearSectionMode\b|<Demo data=\{\w+Demos\.creatable\}', r'## Read only$', 'put clearing and creatable examples after read only'),
        ):
            anchors = positions(anchor)
            if anchors:
                hits.extend((n, 'input-section-order', message) for n in positions(pattern) if n < anchors[0])
    migration_guide = bool(re.search(r'/guides/\d+x-to-\d+x\.mdx$', path))
    section = ''
    for index, (kind, n, text) in enumerate(tokens):
        if kind == 'demo' and detail_page and 'demoProps' in text and COLLAPSED.search(text):
            hits.append((n, 'collapsed-demo', COLLAPSED_MESSAGE))
        if kind == 'demo' and index + 1 < len(tokens) and tokens[index + 1][0] == 'demo':
            hits.append((tokens[index + 1][1], 'adjacent-demos', f'put <br /> between this demo and the one on line {n}'))
        if kind == 'heading' and text.startswith('## '):
            section = text[3:].strip()
            if '/pages/data-grid/' in path and not path.endswith(('/getting-started.mdx', '/accessibility.mdx', '/server-side.mdx')):
                if re.match(r'(Server-side\b|Accessibility$|Keyboard(?: navigation)?$|Row focus and keyboard navigation$)', section, re.I):
                    hits.append((n, 'dedicated-guide', 'link to the DataGrid server-side or accessibility guide instead'))
        grouped_entry = migration_guide and text.startswith('### ') and section in (
            'Appearance and behavior changes', 'Changes for automated migration',
        )
        if kind == 'heading' and text.startswith('###') and not grouped_entry:
            hits.append((n, 'h3-heading', 'documentation pages use ## section headings only'))
    for kind, n, text in tokens:
        lines = text.splitlines()
        for offset, line in enumerate(lines):
            if kind == 'text' and offset and '|' in lines[offset - 1] and '|' in line:
                cells = line.strip().strip('|').split('|')
                if all(re.fullmatch(r':?-+:?', cell.strip()) for cell in cells):
                    hits.append((n + offset - 1, 'pipe-table', 'markdown table is not rendered, use <DataTable /> or a list'))
            prose = re.sub(r'(`+).*?\1', '', line)
            prose = re.sub(r'''[={]\s*(['"]).*?\1''', '', prose)
            if re.search(r'<(?:kbd|kdb)(?=[\s/>]|$)', prose):
                hits.append((n + offset, 'kbd-tag', 'use inline code for key names, for example `Tab`'))
        if kind == 'text':
            for match in re.finditer(r'\[[^\[\]]*`[^\[\]]*\]\(', text):
                hits.append((n + text.count('\n', 0, match.start()), 'code-in-link',
                             'move the link to prose or remove code formatting from its label'))
        if kind == 'text' and '/changelog/' in path:
            for offset, item in enumerate(text.split('\n')):
                plain = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', item)
                if item.startswith('- ') and len(plain) > 200:
                    hits.append((n + offset, 'long-bullet', f'{len(plain)} characters, keep it under 200'))
        if kind != 'text' or text.lstrip().startswith(('-', '>', '1.', '*')):
            continue
        prose = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', text.replace('\n', ' '))
        for sentence in re.split(r'(?<=[.!?:])\s+(?=[A-Z`\[])', prose):
            words = len(sentence.split())
            if words > 30:
                hits.append((n, 'long-sentence', f'{words} words, split it: {sentence[:60]}'))
        links = len(re.findall(r'\]\([^)]*\)', text))
        if links > 2:
            hits.append((n, 'link-dense', f'{links} links in one paragraph, keep one or two'))

    for index, (kind, n, text) in enumerate(tokens):
        if kind == 'table' and text.startswith('<DataTable'):
            if re.search(r'''head\s*=\s*\{\s*\[\s*['"]Key['"]\s*,\s*['"](?:Action|Description)['"]''', text, re.I):
                hits.append((n, 'keyboard-table', 'use <KeyboardEventsTable /> for keyboard shortcuts'))
            if re.search(r'''head\s*=\s*\{\s*\[\s*['"](?:Name|Option|Prop|Field|Parameter)['"]\s*,\s*['"]Type['"]''', text, re.I):
                hits.append((n, 'options-table', 'document typed API fields with a TypeScript interface'))
            for offset, row in enumerate(text.split('\n')):
                if re.search(r"'[^'\n]*`[^'\n]*'|\"[^\"\n]*`[^\"\n]*\"", row):
                    hits.append((n + offset, 'datatable-backtick', 'backticks are displayed literally, use <code>'))
                if re.search(r'<[cC]ode>[^<{]*[{}]', re.sub(r'\{[\'"`].*?[\'"`]\}', '', row)):
                    hits.append((n + offset, 'jsx-brace', "bare { } inside <code> breaks the MDX build, wrap the text in {'...'}"))
        if kind != 'demo':
            continue
        after = []
        for token in tokens[index + 1:]:
            if token[0] in ('heading', 'demo'):
                after.append(token)
                break
            after.append(token)
        closes_with_demo = bool(after) and after[-1][0] == 'demo'
        body = [t for t in after if t[0] not in ('heading', 'demo')]
        for position, token in enumerate(body):
            if token[0] != 'text':
                continue
            introduces = closes_with_demo or any(t[0] in ('code', 'table') for t in body[position + 1:])
            follows_code = any(t[0] == 'code' for t in body[:position])
            if not introduces and not follows_code:
                hits.append((token[1], 'text-after-demo', f'move before the demo on line {n}: {token[2].splitlines()[0][:70]}'))
    return hits


def main():
    files = sys.argv[1:] or changed_files()
    if not files:
        print('No docs pages to check.')
        return 0
    total = 0
    for path in files:
        for n, rule, message in sorted(check_file(path)):
            total += 1
            print(f'{path}:{n}: [{rule}] {message}')
    print(f'{total} issue(s) in {len(files)} file(s).')
    return 1 if total else 0


if __name__ == '__main__':
    sys.exit(main())
