import { useMemo, useRef } from 'react';
import { useIsomorphicEffect } from '@mantine/hooks';
import { type GetStylesApi, useMantineEnv } from '../../core';
import { Combobox } from '../Combobox';
import { OptionsStatus } from '../Combobox/OptionsDropdown/OptionsStatus';
import { usePopoverContext } from '../Popover/Popover.context';
import { PopoverScrollArea } from '../Popover/PopoverScrollArea/PopoverScrollArea';
import { VisuallyHidden } from '../VisuallyHidden';
import type { MentionsFactory } from './Mentions';
import { MentionsOptions, type MentionsOptionsProps } from './MentionsOptions';

export type MentionsDropdownState = 'pending' | 'hidden' | 'visible';

export interface MentionsDropdownProps extends Omit<MentionsOptionsProps, 'query'> {
  ref?: React.Ref<HTMLDivElement>;
  onDropdownStateChange: (state: MentionsDropdownState) => void;
  query: string | null;
  label: string | undefined;
  listId: string | undefined;
  statusId: string | undefined;
  renderStatus: boolean;
  announceStatus: boolean;
  nothingFoundMessage: React.ReactNode;
  loadingMessage: React.ReactNode;
  errorMessage: React.ReactNode;
  getStyles: GetStylesApi<MentionsFactory>;
  maxHeight: number | string | undefined;
  unstyled: boolean | undefined;
}

export function MentionsDropdown({
  ref,
  onDropdownStateChange,
  query,
  label,
  listId,
  statusId,
  renderStatus,
  announceStatus,
  nothingFoundMessage,
  loadingMessage,
  errorMessage,
  getStyles,
  maxHeight,
  unstyled,
  ...others
}: MentionsDropdownProps) {
  const { opened, isPositioned, referenceHidden } = usePopoverContext();
  const env = useMantineEnv();
  const visible = opened && !referenceHidden && (env === 'test' || isPositioned);
  const wasVisible = useRef(false);

  useIsomorphicEffect(() => {
    if (!opened) {
      wasVisible.current = false;
    } else if (visible) {
      wasVisible.current = true;
    }

    onDropdownStateChange(
      visible ? 'visible' : referenceHidden && wasVisible.current ? 'hidden' : 'pending'
    );
  }, [opened, visible, referenceHidden, onDropdownStateChange]);

  const { error, loading } = others.queryState;
  const { renderError, renderEmpty } = others.source?.props ?? {};
  const message = useMemo(() => {
    if (!renderStatus || query == null) {
      return null;
    }

    if (error) {
      return renderError?.(query, error) ?? errorMessage;
    }

    if (loading) {
      return loadingMessage;
    }

    return (renderEmpty?.(query) ?? nothingFoundMessage) || null;
  }, [
    renderStatus,
    query,
    error,
    loading,
    renderError,
    renderEmpty,
    errorMessage,
    loadingMessage,
    nothingFoundMessage,
  ]);

  const text =
    typeof message === 'string' || typeof message === 'number' || typeof message === 'bigint'
      ? message
      : null;
  const richStatus = announceStatus && !!message && text === null;
  const options =
    listId && query != null ? (
      <MentionsOptions query={query} {...others} />
    ) : renderStatus && (error || loading || message) ? (
      <Combobox.Empty {...getStyles('nothingFound')}>{message}</Combobox.Empty>
    ) : null;
  const content = others.virtualizer ? (
    options
  ) : (
    <PopoverScrollArea mah={maxHeight ?? 220} scrollbars="y" unstyled={unstyled}>
      {options}
    </PopoverScrollArea>
  );

  return (
    <>
      {statusId && (
        <VisuallyHidden
          id={richStatus ? undefined : statusId}
          role="status"
          aria-live="polite"
          aria-hidden={richStatus || undefined}
        >
          {announceStatus ? text : null}
        </VisuallyHidden>
      )}
      <Combobox.Dropdown ref={ref}>
        {listId && (
          <Combobox.Options id={listId} aria-label={label}>
            {content}
          </Combobox.Options>
        )}
        <OptionsStatus
          visible={renderStatus}
          id={richStatus ? statusId : undefined}
          aria-hidden={!richStatus || undefined}
        >
          {content}
        </OptionsStatus>
      </Combobox.Dropdown>
    </>
  );
}

MentionsDropdown.displayName = '@mantine/core/MentionsDropdown';
