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
