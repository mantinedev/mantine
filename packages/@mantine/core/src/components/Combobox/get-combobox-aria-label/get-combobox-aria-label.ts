interface GetComboboxAriaLabelInput {
  label: React.ReactNode;
  labelId: string | undefined;
  ariaLabel: string | undefined;
  ariaLabelledBy: string | undefined;
}

export function getComboboxAriaLabel({
  label,
  labelId,
  ariaLabel,
  ariaLabelledBy,
}: GetComboboxAriaLabelInput) {
  if (!labelId) {
    return ariaLabel;
  }

  if (!ariaLabelledBy) {
    return undefined;
  }

  return ariaLabel || (typeof label === 'string' ? label : undefined);
}
