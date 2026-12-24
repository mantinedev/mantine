import type { GetStylesApi } from '../../core';
import { Combobox, ComboboxVirtualizerProps } from '../Combobox';
import { VirtualDropdown, type VirtualRowProps } from '../Combobox/OptionsDropdown/VirtualDropdown';
import type { MentionsFactory } from './Mentions';
import type { ResolvedMentionSource } from './resolve-sources';
import type { MentionsQueryState } from './use-mentions-query';

export interface MentionsOptionsProps {
  virtualizer?: React.ComponentType<ComboboxVirtualizerProps>;
  query: string;
  queryState: MentionsQueryState;
  source: ResolvedMentionSource | null;
  optionIdPrefix: string;
  selectedOptionId: string | null;
  nothingFoundMessage: React.ReactNode;
  loadingMessage: React.ReactNode;
  errorMessage: React.ReactNode;
  getStyles: GetStylesApi<MentionsFactory>;
}

export function MentionsOptions({
  virtualizer,
  query,
  queryState,
  source,
  optionIdPrefix,
  selectedOptionId,
  nothingFoundMessage,
  loadingMessage,
  errorMessage,
  getStyles,
}: MentionsOptionsProps) {
  if (queryState.error) {
    return (
      <Combobox.Empty {...getStyles('nothingFound')}>
        {source?.props.renderError?.(query, queryState.error) ?? errorMessage}
      </Combobox.Empty>
    );
  }

  if (queryState.loading) {
    return <Combobox.Empty {...getStyles('nothingFound')}>{loadingMessage}</Combobox.Empty>;
  }

  if (queryState.items.length === 0) {
    const empty = source?.props.renderEmpty?.(query) ?? nothingFoundMessage;
    return empty ? <Combobox.Empty {...getStyles('nothingFound')}>{empty}</Combobox.Empty> : null;
  }

  const renderRow = (index: number, virtualProps?: VirtualRowProps) => {
    const item = queryState.items[index];
    const optionId = virtualProps?.id ?? `${optionIdPrefix}-${index}`;
    return (
      <Combobox.Option {...virtualProps} value={item.id} key={item.id} id={optionId}>
        {source?.props.renderSuggestion?.({
          item,
          query,
          highlighted: optionId === selectedOptionId,
          index,
        }) ??
          item.display ??
          item.id}
      </Combobox.Option>
    );
  };
  return virtualizer ? (
    <VirtualDropdown
      virtualizer={virtualizer}
      rows={queryState.items.map((item) => ({ value: item.id, label: item.display ?? item.id }))}
      renderRow={renderRow}
    />
  ) : (
    queryState.items.map((_, index) => renderRow(index))
  );
}

MentionsOptions.displayName = '@mantine/core/MentionsOptions';
