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
  if (!ariaLabelledBy) {
    return { labelId, 'aria-label': labelId ? undefined : ariaLabel };
  }

  const fallbackLabelId = ariaLabel?.trim() ? undefined : labelId;
  return {
    labelId: ariaLabelledBy,
    fallbackLabelId,
    'aria-label': fallbackLabelId && typeof label === 'string' ? label : ariaLabel,
  };
}
