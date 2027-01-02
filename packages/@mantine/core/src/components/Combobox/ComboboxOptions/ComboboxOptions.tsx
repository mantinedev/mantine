import { use, useEffect } from 'react';
import { useId } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '../../../core';
import { ComboboxDropdownHidden, useComboboxContext } from '../Combobox.context';
import classes from '../Combobox.module.css';

export type ComboboxOptionsStylesNames = 'options';

export interface ComboboxOptionsProps
  extends BoxProps, CompoundStylesApiProps<ComboboxOptionsFactory>, ElementProps<'div'> {
  /** Id of the element that labels the options list */
  labelledBy?: string;
}

export type ComboboxOptionsFactory = Factory<{
  props: ComboboxOptionsProps;
  ref: HTMLDivElement;
  stylesNames: ComboboxOptionsStylesNames;
  compound: true;
}>;

export const ComboboxOptions = factory<ComboboxOptionsFactory>((_props) => {
  const props = useProps('ComboboxOptions', null, _props);
  const { classNames, className, style, styles, id, onMouseDown, labelledBy, ...others } = props;
  const ctx = useComboboxContext();
  const hidden = use(ComboboxDropdownHidden);
  const _id = useId(id);

  useEffect(() => {
    ctx.store.setListId(_id);
    return () => {
      if (ctx.store.getListId() === _id) {
        ctx.store.setListId(null);
      }
    };
  }, [_id, ctx.store.setListId]);

  useEffect(() => {
    if (!hidden) {
      ctx.setListId(_id);
      return () => ctx.setListId((current) => (current === _id ? null : current));
    }
  }, [_id, ctx.setListId, hidden]);

  return (
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus -- Combobox uses aria-activedescendant pattern: focus stays on the target, options are highlighted via aria-activedescendant rather than DOM focus
    <Box
      {...ctx.getStyles('options', { className, style, classNames, styles })}
      tabIndex={-1}
      {...others}
      id={_id}
      role="listbox"
      aria-labelledby={labelledBy}
      onMouseDown={(event) => {
        event.preventDefault();
        onMouseDown?.(event);
      }}
    />
  );
});

ComboboxOptions.classes = classes;
ComboboxOptions.displayName = '@mantine/core/ComboboxOptions';
