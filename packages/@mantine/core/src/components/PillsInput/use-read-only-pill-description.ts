import { cloneElement, useId } from 'react';
import { filterProps, useProps } from '../../core';
import type { __InputWrapperProps } from '../Input';
import type { PillProps } from '../Pill';
import type { PillsInputFieldProps } from './PillsInputField/PillsInputField';

interface ReadOnlyPillDescriptionOptions {
  enabled: boolean;
  inputId: string;
  pills: React.ReactElement<PillProps>[];
  input: __InputWrapperProps & {
    disabled?: boolean;
    title?: string;
    'aria-description'?: string;
    'aria-describedby'?: string;
    'aria-labelledby'?: string;
    attributes?: { inputField?: Record<string, unknown> };
    wrapperProps?: { id?: string };
  };
}

function getReservedIds(inputId: string, input: ReadOnlyPillDescriptionOptions['input']) {
  const id = input.wrapperProps?.id || inputId;
  const { inputWrapperOrder, label, description, error, success } = input;
  const reserved = new Set([id]);

  if (label && (!inputWrapperOrder || inputWrapperOrder.includes('label'))) {
    reserved.add(input.labelProps?.id || `${id}-label`);
  }
  if (description && (!inputWrapperOrder || inputWrapperOrder.includes('description'))) {
    reserved.add(input.descriptionProps?.id || `${id}-description`);
  }
  if (!inputWrapperOrder || inputWrapperOrder.includes('error')) {
    if (error && typeof error !== 'boolean') {
      reserved.add(input.errorProps?.id || `${id}-error`);
    } else if (!error && success && typeof success !== 'boolean') {
      reserved.add(input.successProps?.id || `${id}-success`);
    }
  }

  return reserved;
}

export function useReadOnlyPillDescription({
  enabled,
  inputId,
  input,
  pills,
}: ReadOnlyPillDescriptionOptions) {
  const prefix = useId();
  const wrapper = useProps<ReadOnlyPillDescriptionOptions['input']>(
    enabled ? ['InputBase', 'PillsInput'] : [],
    {},
    enabled ? input : {}
  );
  const field = useProps<PillsInputFieldProps>(
    enabled ? 'PillsInputField' : [],
    {},
    {
      title: input.title,
      'aria-description': input['aria-description'],
      'aria-describedby': input['aria-describedby'],
      'aria-labelledby': input['aria-labelledby'],
      ...input.attributes?.inputField,
      disabled: input.disabled,
    }
  );
  const defaults = useProps<PillProps>(enabled && pills.length > 0 ? 'Pill' : [], {}, {});
  const attributes = { ...field.attributes?.field, ...field };

  if (
    !enabled ||
    wrapper.disabled ||
    attributes.disabled ||
    attributes['aria-description'] ||
    attributes.title
  ) {
    return { pills };
  }

  const reserved = getReservedIds(inputId, wrapper);
  const labelIds = attributes['aria-labelledby']?.split(/\s+/);
  const ids: string[] = [];
  const describedPills = pills.map((item, index) => {
    const pill = { ...defaults, ...filterProps(item.props) };
    const root: PillProps & { renderRoot?: unknown; component?: unknown } = {
      ...pill.attributes?.root,
      ...pill,
    };
    if (
      root.hidden ||
      root['aria-hidden'] === true ||
      root['aria-hidden'] === 'true' ||
      root['aria-label'] ||
      root['aria-labelledby'] ||
      root.renderRoot ||
      root.component
    ) {
      return item;
    }

    const content = item.props.children;
    const hasLabel =
      typeof content === 'number' || (typeof content === 'string' && !!content.trim());
    if (!hasLabel && !root.id) {
      return item;
    }

    let id = root.id;
    if (typeof id !== 'string' || !id || /\s/.test(id) || reserved.has(id)) {
      id = `${prefix}-pill-${index}`;
      while (reserved.has(id)) {
        id += '-value';
      }
    }

    reserved.add(id);
    if (hasLabel && !labelIds?.includes(id)) {
      ids.push(id);
    }
    return id === root.id ? item : cloneElement(item, { id });
  });
  const describedBy = [...ids, attributes['aria-describedby'], input['aria-describedby']]
    .filter(Boolean)
    .join(' ');

  return {
    pills: describedPills,
    fieldProps: describedBy ? { 'aria-describedby': describedBy } : undefined,
  };
}
