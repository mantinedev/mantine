export function getInputOnChange<Value>(
  setValue: (value: Value | ((current: Value) => Value)) => void,
  radioValue?: Value
) {
  return (val: Value | React.ChangeEvent<unknown> | ((current: Value) => Value)) => {
    if (!val) {
      setValue(val as Value);
    } else if (typeof val === 'function') {
      setValue(val);
    } else if (typeof val === 'object' && 'nativeEvent' in val) {
      const { currentTarget } = val;
      if (currentTarget instanceof HTMLInputElement) {
        if (currentTarget.type === 'checkbox') {
          setValue(currentTarget.checked as any);
        } else if (currentTarget.type === 'radio' && radioValue !== undefined) {
          setValue(radioValue);
        } else {
          setValue(currentTarget.value as any);
        }
      } else if (currentTarget instanceof HTMLSelectElement && currentTarget.multiple) {
        setValue(Array.from(currentTarget.selectedOptions, (option) => option.value) as Value);
      } else if (
        currentTarget instanceof HTMLTextAreaElement ||
        currentTarget instanceof HTMLSelectElement
      ) {
        setValue(currentTarget.value as any);
      }
    } else {
      setValue(val);
    }
  };
}
