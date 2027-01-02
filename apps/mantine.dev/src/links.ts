import { allVersions } from '@mantinex/mantine-meta';
import { MDX_META_DATA } from '@/mdx/data/mdx-meta-data';

export const REPO_BASE = 'https://github.com/mantinedev/mantine/blob/master';
export const DOCS_BASE = `${REPO_BASE}/apps/mantine.dev/src/pages`;
export const SOURCE_BASE = `${REPO_BASE}/packages`;

export function getVersionLink(version: string) {
  const changelog = MDX_META_DATA[`Changelog${version.replaceAll('.', '')}`];
  if (changelog) {
    return changelog.slug;
  }

  const release = allVersions.find((item) => item.version === version);
  return release && version !== '1.0.0'
    ? release.link
    : `https://github.com/mantinedev/mantine/releases/tag/${version}`;
}
