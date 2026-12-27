import { Combobox, ComboboxVirtualizerProps } from '../Combobox';
import { VirtualDropdown, type VirtualRowProps } from '../Combobox/OptionsDropdown/VirtualDropdown';
import type { ResolvedMentionSource } from './resolve-sources';
import type { MentionsQueryState } from './use-mentions-query';

export interface MentionsOptionsProps {
  virtualizer?: React.ComponentType<ComboboxVirtualizerProps>;
  query: string;
  queryState: MentionsQueryState;
  source: ResolvedMentionSource | null;
  optionIdPrefix: string;
  selectedOptionId: string | null;
}

export function MentionsOptions({
  virtualizer,
  query,
  queryState,
  source,
  optionIdPrefix,
  selectedOptionId,
}: MentionsOptionsProps) {
  const renderRow = (index: number, virtualProps?: VirtualRowProps) => {
    const item = queryState.items[index];
    const optionId =
      virtualProps?.id ?? `${optionIdPrefix}-${item.id.replace(/[\s%]/g, encodeURIComponent)}`;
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
