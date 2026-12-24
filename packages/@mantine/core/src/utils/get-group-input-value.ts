import { isPrimitive, Primitive } from '../core';

export function getGroupInputValue(
  event: React.ChangeEvent<HTMLInputElement> | Primitive,
  inputValue?: React.ComponentProps<'input'>['value']
) {
  if (isPrimitive(event)) {
    return event;
  }

  return isPrimitive(inputValue) ? inputValue : event.currentTarget.value;
}
