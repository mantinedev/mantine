const focusBeforeClick = new WeakMap<MouseEvent, Element | null>();
const itemKeydowns = new WeakMap<Element, { event: KeyboardEvent; active: Element | null }>();

function getActiveElement(dropdown: HTMLElement) {
  const root = dropdown.getRootNode() as Document | ShadowRoot;
  let active = root.activeElement ?? dropdown.ownerDocument.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

export function trackMenuActivation(
  event: React.KeyboardEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>
) {
  const item = (event.target as Element).closest?.('[data-menu-item]');
  if (!item || !event.currentTarget.contains(item)) {
    return;
  }

  if ('key' in event) {
    if (event.key === 'Enter' || event.key === ' ') {
      itemKeydowns.set(item, {
        event: event.nativeEvent,
        active: getActiveElement(event.currentTarget),
      });
    }
    return;
  }

  const keydown = itemKeydowns.get(item);
  itemKeydowns.delete(item);
  focusBeforeClick.set(
    event.nativeEvent,
    keydown?.event.defaultPrevented && keydown.event.eventPhase !== Event.NONE
      ? keydown.active
      : getActiveElement(event.currentTarget)
  );
}

export function didMenuItemMoveFocus(dropdown: HTMLElement, event: MouseEvent) {
  const previous = focusBeforeClick.get(event);
  focusBeforeClick.delete(event);
  const active = getActiveElement(dropdown);
  return (
    previous !== undefined &&
    active?.isConnected &&
    active !== previous &&
    active !== dropdown.ownerDocument.body
  );
}

interface MenuItemActivationOptions {
  disabled: boolean | undefined;
  dataDisabled: boolean | undefined;
  ariaDisabled: React.AriaAttributes['aria-disabled'];
  onClick: React.MouseEventHandler<HTMLButtonElement> | undefined;
  onActivate: React.MouseEventHandler<HTMLButtonElement>;
}

export function getMenuItemActivation({
  disabled,
  dataDisabled,
  ariaDisabled,
  onClick,
  onActivate,
}: MenuItemActivationOptions) {
  const isDisabled =
    !!disabled || !!dataDisabled || ariaDisabled === true || ariaDisabled === 'true';

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    onClick?.(event);
    onActivate(event);
  };

  return { isDisabled, handleClick };
}
