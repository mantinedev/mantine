import type { DataGridContextValue } from '../DataGrid.context';
import { clearSelectionAnchor } from '../DataGridBody/row-selection';
import { getSelectedCount } from '../get-selected-count';
import {
  isFocusedKeyboardClick,
  queryOwned,
  restoreGridFocus,
  SCROLL_CONTAINER_SELECTOR,
  useGridFocusOnRemoval,
} from '../hooks/grid-dom';

export function useClearSelection(ctx: DataGridContextValue) {
  const count = getSelectedCount(ctx.store.rowSelection);
  const onRemoval = useGridFocusOnRemoval(count > 0);

  const handleClearSelection = (event: React.MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    const root = isFocusedKeyboardClick(event)
      ? button.closest('[data-selection-bar-visible]')
      : null;

    if (root) {
      onRemoval(button, () => {
        if (!root.isConnected || getSelectedCount(ctx.store.getRowSelection()) > 0) {
          return;
        }

        const viewport = ctx.store.scrollContainerRef.current;
        const container =
          viewport && root.contains(viewport)
            ? viewport
            : root.querySelector<HTMLElement>(
                `${SCROLL_CONTAINER_SELECTOR}, [data-list-view-scope]`
              );
        if (container) {
          restoreGridFocus([
            ...queryOwned(container, '[data-utility="select"] input:enabled'),
            ...queryOwned(
              container,
              '[data-row-id][tabindex="0"], [data-row-id] [data-column-id][tabindex="0"]'
            ),
          ]);
        }
      });
    }

    ctx.table.resetRowSelection(true);
    clearSelectionAnchor(ctx.table.store);
  };

  return { count, handleClearSelection };
}
