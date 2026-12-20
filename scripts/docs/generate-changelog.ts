import fs from 'fs-extra';
import type { Image, Paragraph, Parent, PhrasingContent, RootContent } from 'mdast';
import type { MdxJsxFlowElement, MdxJsxTextElement } from 'mdast-util-mdx-jsx';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkStringify from 'remark-stringify';
import { unified } from 'unified';
import { loadDemoCode } from '../utils/demo-loader';
import { getPath } from '../utils/get-path';

const DEMOS_PATH = getPath('packages/@docs/demos/src/demos');
const mdx = unified()
  .use(remarkParse)
  .use(remarkMdx)
  .use(remarkGfm)
  .use(remarkStringify, { bullet: '-' });

type MdxElement = MdxJsxFlowElement | MdxJsxTextElement;

function getVersion(): string {
  const version = process.argv[2];
  if (!version) {
    // oxlint-disable-next-line no-console
    console.error('Usage: tsx scripts/docs/generate-changelog.ts <version>');
    // oxlint-disable-next-line no-console
    console.error('Example: tsx scripts/docs/generate-changelog.ts 9-0-0');
    process.exit(1);
  }
  return version;
}

function versionToDotted(version: string): string {
  return version.replace(/-/g, '.');
}

function getAttribute(node: MdxElement, name: string) {
  const attribute = node.attributes.find(
    (attr) => attr.type === 'mdxJsxAttribute' && attr.name === name
  );
  const value = attribute?.value;
  return typeof value === 'string' ? value : value?.value || '';
}

function link(url: string, label: string | PhrasingContent[]): Paragraph {
  return {
    type: 'paragraph',
    children: [
      {
        type: 'link',
        url,
        children: typeof label === 'string' ? [{ type: 'text', value: label }] : label,
      },
    ],
  };
}

function image(node: MdxElement): Image {
  return { type: 'image', url: getAttribute(node, 'src'), alt: getAttribute(node, 'alt') };
}

function renderAgentTab(tab: MdxElement) {
  const label = getAttribute(tab, 'label');
  const content: RootContent[] = [
    { type: 'heading', depth: 3, children: [{ type: 'text', value: label }] },
  ];
  const steps = tab.children.filter(
    (child): child is MdxJsxFlowElement =>
      child.type === 'mdxJsxFlowElement' && child.name === 'Timeline.Item'
  );
  steps.forEach((step, index) => {
    if (steps.length > 1) {
      const title = `${index + 1}. ${getAttribute(step, 'title')}`;
      content.push({ type: 'heading', depth: 4, children: [{ type: 'text', value: title }] });
    }
    content.push(...step.children);
  });
  return content;
}

async function renderNode(node: RootContent, changelogUrl: string): Promise<RootContent[] | null> {
  if (node.type === 'mdxjsEsm') {
    return [];
  }
  if (node.type !== 'mdxJsxFlowElement' && node.type !== 'mdxJsxTextElement') {
    return null;
  }

  switch (node.name) {
    case 'SponsorButton':
      return [];
    case 'Demo': {
      const code = await loadDemoCode(getAttribute(node, 'data'), DEMOS_PATH);
      return code ? [{ type: 'code', lang: 'tsx', value: code }] : [];
    }
    case 'MigrationGuideButtons':
      return [link(getAttribute(node, 'href'), 'Open migration guide')];
    case 'ExamplesButton':
      return [link(getAttribute(node, 'link'), getAttribute(node, 'label'))];
    case 'AgentsSetupContent': {
      const source = await fs.readFile(
        getPath('apps/mantine.dev/src/components/AgentsSetup/AgentsSetupContent.mdx'),
        'utf8'
      );
      return mdx.parse(source).children;
    }
    case 'AgentsSetupTab':
      return renderAgentTab(node);
    case 'InlineThemeControl':
      return [link(changelogUrl, 'Try the theme controls on mantine.dev')];
    case 'Video':
      return [link(getAttribute(node, 'src'), 'Watch video')];
    case 'InstallScript':
      return [
        { type: 'code', lang: 'bash', value: `npm install ${getAttribute(node, 'packages')}` },
      ];
    case 'DataTable':
      return [link(changelogUrl, 'View table on mantine.dev')];
    case 'img':
      return node.type === 'mdxJsxTextElement'
        ? [image(node)]
        : [{ type: 'paragraph', children: [image(node)] }];
    case 'a': {
      const url = getAttribute(node, 'href');
      if (node.type === 'mdxJsxTextElement') {
        return [{ type: 'link', url, children: node.children }];
      }
      return node.children.map((child) => {
        if (child.type === 'mdxJsxFlowElement' && child.name === 'img') {
          return link(url, [image(child)]);
        }
        return child.type === 'paragraph' ? link(url, child.children) : child;
      });
    }
    default:
      return node.name && /^[A-Z]/.test(node.name) ? node.children : null;
  }
}

async function renderChildren(parent: Parent, changelogUrl: string) {
  for (let index = 0; index < parent.children.length; index += 1) {
    const node = parent.children[index];
    const replacement = await renderNode(node, changelogUrl);
    if (replacement) {
      parent.children.splice(index, 1, ...replacement);
      index -= 1;
      continue;
    }
    if ('url' in node && node.url.startsWith('/') && !node.url.startsWith('//')) {
      node.url = `https://mantine.dev${node.url}`;
    }
    if ('children' in node) {
      await renderChildren(node, changelogUrl);
    }
  }
}

async function renderChangelog(source: string, version: string) {
  const url = `https://mantine.dev/changelog/${version}`;
  const tree = mdx.parse(source);
  await renderChildren(tree, url);
  tree.children.unshift(link(url, 'View changelog with demos on mantine.dev website'));
  return mdx.stringify(tree);
}

async function main() {
  const version = getVersion();
  const dottedVersion = versionToDotted(version);

  const mdxPath = getPath(`apps/mantine.dev/src/pages/changelog/${version}.mdx`);
  if (!(await fs.pathExists(mdxPath))) {
    // oxlint-disable-next-line no-console
    console.error(`MDX file not found: ${mdxPath}`);
    process.exit(1);
  }

  const output = await renderChangelog(await fs.readFile(mdxPath, 'utf8'), version);

  const changelogDir = getPath('.changelog');
  await fs.ensureDir(changelogDir);

  const outputPath = getPath(`.changelog/${dottedVersion}.md`);
  await fs.writeFile(outputPath, output, 'utf-8');

  // oxlint-disable-next-line no-console
  console.log(`Generated changelog: ${outputPath}`);
}

main().catch((error) => {
  // oxlint-disable-next-line no-console
  console.error('Failed to generate changelog.', error);
  process.exit(1);
});
