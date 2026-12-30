import { useEffect, useRef } from 'react';
import {
  CloseButton,
  ElementProps,
  Input,
  InputProps,
  InputWrapperContext,
  useProps,
} from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import { useEmojiPickerContext } from './EmojiPicker.context';

interface EmojiPickerSearchProps {
  query: string;
  onQueryChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  inputRef?: React.Ref<HTMLInputElement>;
  onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  controls?: string;
  activeDescendant?: string;
  searchInputProps?: InputProps;
}

export function useSearchDescription(
  inputProps: InputProps | undefined,
  label: string,
  emptyId: string | undefined,
  emptyContent: React.ReactNode
): { inputProps: InputProps | undefined; descriptionId: string | undefined } {
  const props = useProps<InputProps & ElementProps<'input', keyof InputProps>, null>(
    emptyId ? 'Input' : [],
    null,
    { role: 'searchbox', 'aria-label': label, ...inputProps }
  );
  const field = { ...props, ...props.attributes?.input };
  const message =
    typeof emptyContent === 'string' ? emptyContent.trim().replace(/\s+/g, ' ') : null;
  if (
    !emptyId ||
    field.role !== 'searchbox' ||
    field.id === emptyId ||
    field['aria-labelledby'] !== undefined ||
    field['aria-describedby'] !== undefined ||
    field['aria-description'] !== undefined ||
    field.title !== undefined ||
    message === '' ||
    message ===
      String(field['aria-label'] ?? '')
        .trim()
        .replace(/\s+/g, ' ')
  ) {
    return { inputProps, descriptionId: undefined };
  }

  return {
    inputProps: {
      ...inputProps,
      attributes: {
        ...props.attributes,
        input: { ...props.attributes?.input, 'aria-describedby': emptyId },
      },
    },
    descriptionId: emptyId,
  };
}

const RESET_WRAPPER_CONTEXT = {
  offsetTop: false,
  offsetBottom: false,
  describedBy: undefined,
  inputId: undefined,
  labelId: undefined,
  getStyles: null,
};

export function EmojiPickerSearch({
  query,
  onQueryChange,
  placeholder,
  autoFocus,
  inputRef,
  onKeyDown,
  controls,
  activeDescendant,
  searchInputProps,
}: EmojiPickerSearchProps) {
  const ctx = useEmojiPickerContext();
  const localRef = useRef<HTMLInputElement>(null);
  const mergedRef = useMergedRef(localRef, inputRef);

  useEffect(() => {
    if (autoFocus) {
      localRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const handleClear = () => {
    onQueryChange('');
    localRef.current?.focus();
  };

  return (
    <div {...ctx.getStyles('search')}>
      <InputWrapperContext value={RESET_WRAPPER_CONTEXT}>
        <Input
          {...ctx.getStyles('searchInput')}
          ref={mergedRef}
          size={ctx.size}
          value={query}
          onChange={(event) => onQueryChange(event.currentTarget.value)}
          placeholder={placeholder || ctx.labels.search}
          role="searchbox"
          aria-label={ctx.labels.search}
          aria-controls={controls}
          aria-activedescendant={activeDescendant}
          onKeyDown={onKeyDown}
          rightSectionPointerEvents="all"
          rightSection={
            query ? (
              <CloseButton
                size="sm"
                onMouseDown={(event) => event.preventDefault()}
                onClick={handleClear}
                aria-label={ctx.labels.clearSearch}
              />
            ) : undefined
          }
          {...searchInputProps}
        />
      </InputWrapperContext>
    </div>
  );
}
