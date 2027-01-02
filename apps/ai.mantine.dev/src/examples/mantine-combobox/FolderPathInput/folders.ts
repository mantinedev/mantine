export interface Folder {
  path: string;
  name: string;
  documents: number;
  isNew?: boolean;
}

const INITIAL_FOLDERS: [string, number][] = [
  ['documents', 8],
  ['documents/drafts', 4],
  ['documents/drafts/articles', 3],
  ['documents/drafts/articles/2026', 2],
  ['documents/drafts/notes', 7],
  ['documents/published', 12],
  ['documents/published/guides', 5],
  ['documents/published/reports', 9],
  ['documents/templates', 6],
  ['documents/templates/contracts', 3],
  ['documents/templates/letters', 4],
  ['projects', 0],
  ['projects/web', 2],
  ['projects/web/forms', 11],
  ['projects/web/forms/onboarding', 3],
  ['projects/web/forms/checkout', 4],
  ['projects/web/landing pages', 5],
  ['projects/web/assets', 14],
  ['projects/web/assets/icons', 8],
  ['projects/web/assets/photos', 10],
  ['projects/mobile', 1],
  ['projects/mobile/ios', 8],
  ['projects/mobile/android', 6],
  ['projects/mobile/design', 3],
  ['projects/brand', 2],
  ['projects/brand/logos', 7],
  ['projects/brand/campaigns', 4],
  ['projects/brand/campaigns/summer', 2],
  ['team', 0],
  ['team/meeting notes', 6],
  ['team/meeting notes/planning', 3],
  ['team/meeting notes/retrospectives', 4],
  ['team/handbook', 9],
  ['team/handbook/policies', 5],
  ['team/handbook/onboarding', 4],
  ['finance', 0],
  ['finance/invoices', 15],
  ['finance/invoices/2026', 6],
  ['finance/budgets', 3],
  ['finance/receipts', 12],
  ['archive', 0],
  ['archive/2025', 16],
];

export const initialFolders: Folder[] = INITIAL_FOLDERS.map(([path, documents]) => ({
  path,
  name: path.slice(path.lastIndexOf('/') + 1),
  documents,
}));

export const validFolderName = (name: string) =>
  /^[\p{L}\p{N} _-]+$/u.test(name) && name.trim() !== '';

export function normalizePath(path: string) {
  return path.endsWith('/') ? path.slice(0, -1) : path;
}

export function folderExists(folders: Folder[], path: string) {
  return folders.some((folder) => folder.path === normalizePath(path));
}

export function getPathContext(folders: Folder[], value: string) {
  const slash = value.lastIndexOf('/');
  const isExactFolder = !value.endsWith('/') && folderExists(folders, value);
  const parent = isExactFolder ? value : slash === -1 ? '' : value.slice(0, slash);
  const segment = isExactFolder ? '' : value.slice(slash + 1);
  const validParent =
    parent === '' || (parent === normalizePath(parent) && folderExists(folders, parent));
  const validSegment = segment === '' || validFolderName(segment);
  const children = validParent
    ? folders.filter((folder) => {
        const separator = folder.path.lastIndexOf('/');
        return (separator === -1 ? '' : folder.path.slice(0, separator)) === parent;
      })
    : [];
  const matches = children
    .filter((folder) => folder.name.toLocaleLowerCase().includes(segment.toLocaleLowerCase()))
    .sort((a, b) => {
      const aStarts = a.name.toLocaleLowerCase().startsWith(segment.toLocaleLowerCase());
      const bStarts = b.name.toLocaleLowerCase().startsWith(segment.toLocaleLowerCase());
      return Number(bStarts) - Number(aStarts) || a.name.localeCompare(b.name);
    });

  return { parent, segment, validParent, validSegment, children, matches };
}

export function getPathError(folders: Folder[], value: string) {
  const segments = normalizePath(value).split('/');
  if (segments.some((segment) => !validFolderName(segment))) {
    return 'Folder names can only contain letters, numbers, spaces, - and _';
  }
  if (!folderExists(folders, value)) {
    return 'This folder does not exist';
  }
  return null;
}

export function removeSegmentBeforeCaret(path: string, caret: number) {
  const separator = path.lastIndexOf('/', caret - 2);
  const prefix = path.slice(0, separator + 1);
  return { path: prefix + path.slice(caret), caret: prefix.length };
}
