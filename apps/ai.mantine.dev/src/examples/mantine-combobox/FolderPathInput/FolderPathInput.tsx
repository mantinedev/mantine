import { useEffect, useRef, useState } from 'react';
import { IconFolder, IconFolderPlus } from '@tabler/icons-react';
import { Button, Combobox, Stack, Text, TextInput, Title, useCombobox } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import {
  getPathContext,
  getPathError,
  initialFolders,
  normalizePath,
  removeSegmentBeforeCaret,
  type Folder,
} from './folders';
import classes from './FolderPathInput.module.css';

interface SavedLocation {
  savedPath: string;
  createdFolders: string[];
}

export function FolderPathInput() {
  const [folders, setFolders] = useState<Folder[]>(initialFolders);
  const [path, setPath] = useState('documents/drafts');
  const [touched, setTouched] = useState(false);
  const [saved, setSaved] = useState<SavedLocation | null>(null);
  const selectNextAfterArrowRight = useRef(false);
  const combobox = useCombobox({ onDropdownClose: () => combobox.resetSelectedOption() });
  const context = getPathContext(folders, path);
  const error = getPathError(folders, path);
  const complete = error === null;
  const canCreate =
    context.validParent &&
    context.validSegment &&
    context.segment !== '' &&
    context.matches.length === 0;
  const options = context.validParent && context.validSegment ? context.matches : [];

  useEffect(() => {
    if (combobox.dropdownOpened) {
      if (complete && !selectNextAfterArrowRight.current) {
        combobox.resetSelectedOption();
      } else {
        combobox.selectFirstOption();
      }
      selectNextAfterArrowRight.current = false;
    }
  }, [path, folders, combobox.dropdownOpened]);

  const updatePath = (next: string) => {
    setPath(next);
    setTouched(false);
    combobox.openDropdown();
  };

  const handleOption = (value: string) => {
    if (value === '$create') {
      const newPath = context.parent ? `${context.parent}/${context.segment}` : context.segment;
      setFolders((current) => [
        ...current,
        { path: newPath, name: context.segment, documents: 0, isNew: true },
      ]);
      updatePath(`${newPath}/`);
      return;
    }
    updatePath(`${value}/`);
  };

  const save = () => {
    if (!complete) {
      setTouched(true);
      return;
    }

    const savedPath = normalizePath(path);
    setSaved({
      savedPath,
      createdFolders: folders.filter((folder) => folder.isNew).map((folder) => folder.path),
    });
    combobox.closeDropdown();
    notifications.show({
      title: 'Document saved',
      message: `Saved to ${savedPath.split('/').join(' / ')}`,
    });
  };

  return (
    <div className={classes.page}>
      <Stack gap="md">
        <div>
          <Title order={2} className={classes.header}>
            Save document
          </Title>
          <Text size="sm">
            Choose a folder in your workspace. Type a path or complete it one folder at a time.
          </Text>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save();
          }}
        >
          <Stack gap="md">
            <Combobox store={combobox} onOptionSubmit={handleOption} position="bottom-start">
              <Combobox.Target>
                <TextInput
                  label="Save to"
                  placeholder="projects/web/forms"
                  value={path}
                  error={touched || !context.validSegment ? error : undefined}
                  className={classes.field}
                  onChange={(event) => updatePath(event.currentTarget.value)}
                  onFocus={() => combobox.openDropdown()}
                  onClick={() => combobox.openDropdown()}
                  onBlur={() => {
                    setTouched(true);
                    combobox.closeDropdown();
                  }}
                  onKeyDown={(event) => {
                    const input = event.currentTarget;
                    const selected = combobox.getSelectedOptionIndex();
                    if (
                      event.key === 'Backspace' &&
                      input.selectionStart === input.selectionEnd &&
                      input.selectionStart !== null &&
                      input.selectionStart > 0 &&
                      path[input.selectionStart - 1] === '/'
                    ) {
                      event.preventDefault();
                      const next = removeSegmentBeforeCaret(path, input.selectionStart);
                      updatePath(next.path);
                      requestAnimationFrame(() => input.setSelectionRange(next.caret, next.caret));
                    } else if (event.key === 'Tab' && selected !== -1 && combobox.dropdownOpened) {
                      event.preventDefault();
                      combobox.clickSelectedOption();
                    } else if (
                      event.key === 'ArrowRight' &&
                      selected !== -1 &&
                      input.selectionStart === path.length &&
                      input.selectionEnd === path.length
                    ) {
                      event.preventDefault();
                      selectNextAfterArrowRight.current = true;
                      combobox.clickSelectedOption();
                    } else if (event.key === 'Enter' && selected === -1 && !complete) {
                      event.preventDefault();
                      setTouched(true);
                    }
                  }}
                />
              </Combobox.Target>
              <Combobox.Dropdown>
                <Combobox.Header>
                  {context.parent ? context.parent.split('/').join(' / ') : 'Workspace'}
                </Combobox.Header>
                <Combobox.ScrollArea mah={300} viewportProps={{ tabIndex: -1 }}>
                  <Combobox.Options>
                    {options.map((folder) => (
                      <Combobox.Option
                        value={folder.path}
                        key={folder.path}
                        className={classes.option}
                      >
                        <span className={classes.optionContent}>
                          <IconFolder size={16} className={classes.folderIcon} aria-hidden="true" />
                          <span className={classes.optionName}>{folder.name}</span>
                          {folder.isNew && <span className={classes.newMarker}>New</span>}
                          <span className={classes.optionMeta}>
                            {folder.documents} {folder.documents === 1 ? 'document' : 'documents'}
                          </span>
                          {folders.some(
                            (child) =>
                              child.path.startsWith(`${folder.path}/`) &&
                              !child.path.slice(folder.path.length + 1).includes('/')
                          ) && <span aria-hidden="true">›</span>}
                        </span>
                      </Combobox.Option>
                    ))}
                    {canCreate && (
                      <Combobox.Option value="$create" className={classes.option}>
                        <span className={classes.optionContent}>
                          <IconFolderPlus size={16} aria-hidden="true" />
                          <span>
                            Create folder “{context.segment}” in{' '}
                            {context.parent ? context.parent.split('/').join(' / ') : 'Workspace'}
                          </span>
                        </span>
                      </Combobox.Option>
                    )}
                    {options.length === 0 && !canCreate && (
                      <Combobox.Empty>
                        {context.validParent && context.validSegment
                          ? 'No subfolders here'
                          : 'Choose an existing parent folder'}
                      </Combobox.Empty>
                    )}
                  </Combobox.Options>
                </Combobox.ScrollArea>
              </Combobox.Dropdown>
            </Combobox>
            <Button type="submit" disabled={!complete} className={classes.saveButton}>
              Save
            </Button>
          </Stack>
        </form>
        {saved && (
          <div aria-label="Saved location">
            <Text size="sm" fw={600} mb="xs">
              Saved location
            </Text>
            <pre className={classes.result}>{JSON.stringify(saved, null, 2)}</pre>
          </div>
        )}
      </Stack>
    </div>
  );
}
