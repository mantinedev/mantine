import {
  folderExists,
  getPathContext,
  getPathError,
  initialFolders,
  removeSegmentBeforeCaret,
} from './folders';

describe('folder path helpers', () => {
  it('starts with a workspace of about forty folders four levels deep', () => {
    expect(initialFolders).toHaveLength(42);
    expect(folderExists(initialFolders, 'projects/web/forms/onboarding')).toBe(true);
  });

  it('lists the top-level folders from the workspace root', () => {
    expect(getPathContext(initialFolders, '').matches.map((folder) => folder.name)).toContain(
      'projects'
    );
  });

  it('sorts prefix matches ahead of contains matches', () => {
    const names = getPathContext(initialFolders, 'documents/drafts/ar').matches.map(
      (folder) => folder.name
    );
    expect(names).toEqual(['articles']);
    const options = getPathContext(initialFolders, 'projects/brand/').matches.map(
      (folder) => folder.name
    );
    expect(options).toEqual(['campaigns', 'logos']);
  });

  it('accepts an existing path with or without a trailing slash', () => {
    expect(getPathError(initialFolders, 'documents/drafts')).toBeNull();
    expect(getPathError(initialFolders, 'documents/drafts/')).toBeNull();
  });

  it('shows children of an exact folder without requiring a trailing slash', () => {
    const context = getPathContext(initialFolders, 'documents/drafts');
    expect(context.parent).toBe('documents/drafts');
    expect(context.matches.map((folder) => folder.name)).toEqual(['articles', 'notes']);
  });

  it('rejects unknown folders and illegal characters', () => {
    expect(getPathError(initialFolders, 'projects/web/missing')).toBe('This folder does not exist');
    expect(getPathError(initialFolders, 'projects/web/name!')).toMatch(/letters, numbers/);
  });

  it('rejects a parent with an extra separator', () => {
    expect(getPathContext(initialFolders, 'projects//new').validParent).toBe(false);
  });

  it('moves up one whole level after a slash', () => {
    expect(removeSegmentBeforeCaret('projects/web/forms/', 19)).toEqual({
      path: 'projects/web/',
      caret: 13,
    });
    expect(removeSegmentBeforeCaret('projects/', 9)).toEqual({ path: '', caret: 0 });
  });

  it('keeps the suffix when removing a segment before an interior slash', () => {
    expect(removeSegmentBeforeCaret('projects/web/forms', 13)).toEqual({
      path: 'projects/forms',
      caret: 9,
    });
  });
});
