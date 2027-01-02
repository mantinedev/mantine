import { Component, useCallback, useEffect, useRef } from 'react';
import { useLatestRef } from '@mantine/hooks';
import { movePill, PillReorderPosition } from './move-pill';

export interface PillReorderProps {
  draggable: boolean;
  tabIndex: number;
  'data-mantine-pill-index': number;
  'aria-keyshortcuts': string;
  onPointerDown?: React.PointerEventHandler<HTMLElement>;
  onClick?: React.MouseEventHandler<HTMLElement>;
  onMouseDown: (event: React.MouseEvent<HTMLElement>) => void;
  onDragStart: (event: React.DragEvent<HTMLElement>) => void;
  onDragOver: (event: React.DragEvent<HTMLElement>) => void;
  onDragLeave: (event: React.DragEvent<HTMLElement>) => void;
  onDrop: (event: React.DragEvent<HTMLElement>) => void;
  onDragEnd: (event: React.DragEvent<HTMLElement>) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
}

export interface PillsReorderListProps {
  ref?: (node: HTMLDivElement | null) => void;
}

export interface UsePillsReorderInput<T> {
  value: T[];
  onChange: (value: T[]) => void;
  enabled: boolean | undefined;
}

interface PillDragState {
  draggedIndex: number | null;
  currentDropTarget: HTMLElement | null;
}

interface PendingFocus<T> {
  container: HTMLElement | null;
  source: HTMLElement;
  sourceIndex: number;
  focusedPill?: HTMLElement | null;
  pointerFocus?: 'destination' | 'none';
  index: number;
  previousValue: T[];
  expectedValue: T[];
}

const findSearchInput = (container: HTMLElement): HTMLInputElement | null => {
  const lastChild = container.lastElementChild;
  if (!lastChild) {
    return null;
  }
  if (lastChild instanceof HTMLInputElement) {
    return lastChild;
  }
  return lastChild.querySelector<HTMLInputElement>('input');
};

const valuesMatch = <T>(a: T[], b: T[]): boolean => {
  if (a === b) {
    return true;
  }
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
};

interface PillReorderFocusProps {
  children: React.ReactNode;
  pendingFocusRef: React.RefObject<PendingFocus<unknown> | null>;
}

export class PillReorderFocus extends Component<PillReorderFocusProps> {
  getSnapshotBeforeUpdate() {
    const pending = this.props.pendingFocusRef.current;
    const pill = pending?.container
      ?.querySelector(':focus')
      ?.closest<HTMLElement>('[data-mantine-pill-index]');
    if (!pending || !pill || pill.parentElement !== pending.container) {
      return null;
    }

    const index = Number(pill.dataset.mantinePillIndex);
    return index === pending.sourceIndex || index === pending.index ? pill : null;
  }

  componentDidUpdate(
    _prevProps: PillReorderFocusProps,
    _prevState: unknown,
    pill: HTMLElement | null
  ) {
    const pending = this.props.pendingFocusRef.current;
    if (pending) {
      pending.focusedPill = pill;
    }
  }

  render() {
    return this.props.children;
  }
}

export function usePillsReorder<T>(input: UsePillsReorderInput<T>) {
  const { getPillProps, getListProps, handleInputKeyDown } = usePillsReorderInternal(input);
  return { getPillProps, getListProps, handleInputKeyDown };
}

export function usePillsReorderInternal<T>({ value, onChange, enabled }: UsePillsReorderInput<T>) {
  const dragStateRef = useRef<PillDragState>({ draggedIndex: null, currentDropTarget: null });
  const pendingFocusRef = useRef<PendingFocus<T> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const valueRef = useLatestRef(value);

  useEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) {
      return;
    }
    if (!valuesMatch(value, pending.expectedValue)) {
      if (
        !enabled ||
        pending.focusedPill === undefined ||
        !valuesMatch(value, pending.previousValue)
      ) {
        pendingFocusRef.current = null;
      } else if (pending.pointerFocus === 'destination') {
        pending.pointerFocus = 'none';
      }
      return;
    }

    pendingFocusRef.current = null;
    const { focusedPill = pending.source } = pending;
    if (!enabled || !focusedPill || pending.pointerFocus === 'none') {
      return;
    }

    const { activeElement, body } = focusedPill.ownerDocument;
    const focusLost =
      activeElement === body && !body.matches('[tabindex]:focus, [contenteditable]:focus');
    if (!focusLost && !focusedPill.matches(':focus')) {
      return;
    }

    const onOtherPill = Number(focusedPill.dataset.mantinePillIndex) === pending.index;
    const index = onOtherPill && !pending.pointerFocus ? pending.sourceIndex : pending.index;
    pending.container?.querySelector<HTMLElement>(`[data-mantine-pill-index="${index}"]`)?.focus();
  });

  const setContainer = useCallback((node: HTMLDivElement | null) => {
    containerRef.current = node;
  }, []);

  const getListProps = (): PillsReorderListProps => {
    if (!enabled) {
      return {};
    }
    return { ref: setContainer };
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!enabled || event.key !== 'ArrowLeft') {
      return;
    }

    const input = event.currentTarget;
    const caretAtStart =
      input.value.length === 0 || (input.selectionStart === 0 && input.selectionEnd === 0);
    if (!caretAtStart) {
      return;
    }

    const container = containerRef.current;
    if (!container) {
      return;
    }

    const pills = container.querySelectorAll<HTMLElement>('[data-mantine-pill-index]');
    if (pills.length === 0) {
      return;
    }

    event.preventDefault();
    if (pendingFocusRef.current) {
      pendingFocusRef.current.pointerFocus = undefined;
    }
    pills[pills.length - 1].focus();
  };

  const getPillProps = (index: number): PillReorderProps | undefined => {
    if (!enabled) {
      return undefined;
    }

    return {
      draggable: true,
      tabIndex: -1,
      'data-mantine-pill-index': index,
      'aria-keyshortcuts': 'Alt+ArrowLeft Alt+ArrowRight',
      onPointerDown: (event) => {
        event.stopPropagation();
        const pending = pendingFocusRef.current;
        if (pending && event.button === 0) {
          pending.pointerFocus = pending.focusedPill === undefined ? 'destination' : 'none';
        }
      },
      onClick: (event) => event.stopPropagation(),
      onMouseDown: (event) => {
        if (event.button === 0) {
          event.stopPropagation();
        }
      },
      onDragStart: (event) => {
        event.stopPropagation();
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', String(index));
        dragStateRef.current.draggedIndex = index;

        const target = event.currentTarget;
        const rect = target.getBoundingClientRect();
        event.dataTransfer.setDragImage(
          target,
          event.clientX - rect.left,
          event.clientY - rect.top
        );

        requestAnimationFrame(() => {
          target.setAttribute('data-dragging', 'true');
        });
      },
      onDragOver: (event) => {
        const { draggedIndex } = dragStateRef.current;
        if (draggedIndex === null || draggedIndex === index) {
          return;
        }

        const target = event.currentTarget;
        const rect = target.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const isRtl = getComputedStyle(target).direction === 'rtl';
        const isStart = isRtl ? x > rect.width / 2 : x < rect.width / 2;
        const position: PillReorderPosition = isStart ? 'before' : 'after';

        event.preventDefault();
        event.stopPropagation();
        event.dataTransfer.dropEffect = 'move';

        const prevTarget = dragStateRef.current.currentDropTarget;
        if (prevTarget && prevTarget !== target) {
          prevTarget.removeAttribute('data-drag-over');
        }

        target.setAttribute('data-drag-over', position);
        dragStateRef.current.currentDropTarget = target;
      },
      onDragLeave: (event) => {
        const target = event.currentTarget;
        const related = event.relatedTarget as Node | null;
        if (related && target.contains(related)) {
          return;
        }

        target.removeAttribute('data-drag-over');
        if (dragStateRef.current.currentDropTarget === target) {
          dragStateRef.current.currentDropTarget = null;
        }
      },
      onDrop: (event) => {
        event.preventDefault();
        event.stopPropagation();

        const target = event.currentTarget;
        const position = target.getAttribute('data-drag-over') as PillReorderPosition | null;
        target.removeAttribute('data-drag-over');

        const { draggedIndex } = dragStateRef.current;
        if (draggedIndex !== null && position && draggedIndex !== index) {
          const nextValue = movePill(valueRef.current, draggedIndex, index, position);
          if (nextValue !== valueRef.current) {
            onChange(nextValue);
          }
        }

        dragStateRef.current.draggedIndex = null;
        dragStateRef.current.currentDropTarget = null;
      },
      onDragEnd: (event) => {
        const target = event.currentTarget;
        target.removeAttribute('data-dragging');

        const prevTarget = dragStateRef.current.currentDropTarget;
        if (prevTarget) {
          prevTarget.removeAttribute('data-drag-over');
        }

        dragStateRef.current.draggedIndex = null;
        dragStateRef.current.currentDropTarget = null;
      },
      onKeyDown: (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
          return;
        }

        const target = event.currentTarget;
        const isRtl = getComputedStyle(target).direction === 'rtl';
        const movingForward = isRtl ? event.key === 'ArrowLeft' : event.key === 'ArrowRight';
        const targetIndex = movingForward ? index + 1 : index - 1;

        if (event.altKey) {
          if (targetIndex < 0 || targetIndex >= valueRef.current.length) {
            return;
          }

          event.preventDefault();
          event.stopPropagation();

          const position: PillReorderPosition = movingForward ? 'after' : 'before';
          const nextValue = movePill(valueRef.current, index, targetIndex, position);
          if (nextValue === valueRef.current) {
            return;
          }

          pendingFocusRef.current = {
            container: target.parentElement,
            source: target,
            sourceIndex: index,
            index: targetIndex,
            previousValue: valueRef.current,
            expectedValue: nextValue,
          };
          onChange(nextValue);
          return;
        }

        if (targetIndex < 0) {
          return;
        }

        const container = target.parentElement;
        if (!container) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();

        if (pendingFocusRef.current) {
          pendingFocusRef.current.pointerFocus = undefined;
        }

        if (targetIndex >= valueRef.current.length) {
          findSearchInput(container)?.focus();
          return;
        }

        container.querySelector<HTMLElement>(`[data-mantine-pill-index="${targetIndex}"]`)?.focus();
      },
    };
  };

  return { getPillProps, getListProps, handleInputKeyDown, pendingFocusRef };
}
