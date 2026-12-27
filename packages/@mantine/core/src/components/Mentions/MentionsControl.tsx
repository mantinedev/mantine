import { use } from 'react';
import { InputWrapperContext } from '../Input/InputWrapper.context';

export interface MentionsControlProps extends React.ComponentPropsWithoutRef<'textarea'> {
  singleLine: boolean;
  controlRef: React.Ref<HTMLTextAreaElement | HTMLInputElement>;
  interactive: boolean;
  inline: boolean;
  listId: string | undefined;
  statusId: string | undefined;
  activeDescendant: string | undefined;
  popupVisible: boolean;
}

export function MentionsControl({
  singleLine,
  controlRef,
  interactive,
  inline,
  listId,
  statusId,
  activeDescendant,
  popupVisible,
  ...others
}: MentionsControlProps) {
  const ctx = use(InputWrapperContext);
  const describedBy = others['aria-describedby'];
  const descriptionIds = [describedBy === '' ? undefined : ctx.describedBy, describedBy, statusId]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);
  const sharedProps = {
    ref: controlRef as any,
    id: ctx.inputId,
    ...others,
    'aria-describedby': Array.from(new Set(descriptionIds)).join(' ') || undefined,
    role: singleLine ? 'combobox' : undefined,
    'aria-autocomplete': interactive ? (inline ? 'inline' : 'list') : undefined,
    'aria-haspopup': interactive && !inline ? 'listbox' : undefined,
    'aria-expanded': singleLine ? !!listId : undefined,
    'aria-controls': listId,
    'aria-activedescendant': activeDescendant,
    'data-mantine-stop-propagation': popupVisible || undefined,
  } as const;

  return singleLine ? (
    <input {...(sharedProps as React.ComponentPropsWithoutRef<'input'>)} />
  ) : (
    <textarea {...sharedProps} />
  );
}

MentionsControl.displayName = '@mantine/core/MentionsControl';
