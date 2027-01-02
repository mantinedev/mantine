import { TableOfContents, TableOfContentsProps } from './TableOfContents';

export default { title: 'TableOfContents' };

const headings = [
  { depth: 1, value: 'Getting started' },
  { depth: 2, value: 'Installation' },
  { depth: 2, value: 'Usage' },
  { depth: 2, value: 'Theming' },
  { depth: 3, value: 'Colors' },
  { depth: 3, value: 'Typography' },
  { depth: 3, value: 'Spacing' },
  { depth: 2, value: 'Components' },
  { depth: 3, value: 'Button' },
  { depth: 3, value: 'Input' },
  { depth: 2, value: 'FAQ' },
];

function Headings() {
  return (
    <div id="toc-story-headings" style={{ position: 'absolute', left: -9999, top: 0 }}>
      {headings.map((heading, index) => {
        const Tag = `h${heading.depth}` as 'h1';
        return (
          <Tag key={index} id={`toc-story-heading-${index}`}>
            {heading.value}
          </Tag>
        );
      })}
    </div>
  );
}

function Toc(props: Partial<TableOfContentsProps>) {
  return (
    <TableOfContents
      scrollSpyOptions={{ selector: '#toc-story-headings :is(h1, h2, h3)' }}
      {...props}
    />
  );
}

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 350 }}>
      <Headings />
      <Toc initialData={headings} />
    </div>
  );
}
