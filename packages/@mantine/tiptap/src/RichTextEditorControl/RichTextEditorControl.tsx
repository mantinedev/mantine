import { type Editor, useEditorState } from '@tiptap/react';
import {
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  filterProps,
  MantineTheme,
  UnstyledButton,
  useMantineTheme,
  useProps,
} from '@mantine/core';
import { RichTextEditorLabels } from '../labels';
import { useRichTextEditorContext } from '../RichTextEditor.context';
import classes from '../RichTextEditor.module.css';

export type RichTextEditorControlStylesNames = 'control';

export interface RichTextEditorControlProps
  extends BoxProps, CompoundStylesApiProps<RichTextEditorControlFactory>, ElementProps<'button'> {
  /** Determines whether the control should have active state. When defined, the control is treated as a toggle button and exposes `aria-pressed` in both states. */
  active?: boolean;

  /** Determines whether the control can be interacted with, set `false` to make the control to act as a label */
  interactive?: boolean;
}

export type RichTextEditorControlFactory = Factory<{
  props: RichTextEditorControlProps;
  ref: HTMLButtonElement;
  stylesNames: RichTextEditorControlStylesNames;
  compound: true;
}>;

const defaultProps = {
  interactive: true,
} satisfies Partial<RichTextEditorControlProps>;

type ControlProps = RichTextEditorControlProps & { __pressed?: boolean };

function canInferPressed(theme: MantineTheme, props: Record<string, any>) {
  const defaults = theme.components.UnstyledButton?.defaultProps;
  const button = {
    ...(typeof defaults === 'function' ? defaults(theme) : defaults),
    ...filterProps(props),
  };
  const root = button.attributes?.root;
  const role = button.role ?? root?.role;

  return (
    (button.component === undefined || button.component === 'button') &&
    (role === undefined || role === 'button') &&
    !button.renderRoot &&
    !root?.renderRoot &&
    button['aria-pressed'] === undefined &&
    root?.['aria-pressed'] === undefined
  );
}

export const RichTextEditorControl = factory<RichTextEditorControlFactory>(
  (_props: ControlProps) => {
    const props = useProps('RichTextEditorControl', defaultProps, _props);
    const {
      classNames,
      className,
      style,
      styles,
      vars,
      interactive,
      active,
      __pressed,
      onMouseDown,
      disabled,
      ...others
    } = props;
    const ctx = useRichTextEditorContext();
    const theme = useMantineTheme();
    const controlProps = {
      ...others,
      ...ctx.getStyles('control', { className, style, classNames, styles }),
    };
    const pressed =
      active ??
      (interactive && __pressed !== undefined && canInferPressed(theme, controlProps)
        ? __pressed
        : undefined);

    return (
      <UnstyledButton
        aria-pressed={interactive ? pressed : undefined}
        {...controlProps}
        disabled={disabled}
        data-rich-text-editor-control
        tabIndex={interactive ? 0 : -1}
        data-interactive={interactive || undefined}
        data-disabled={disabled || undefined}
        data-active={active || undefined}
        unstyled={ctx.unstyled}
        variant={ctx.variant || 'default'}
        onMouseDown={(event) => {
          event.preventDefault();
          onMouseDown?.(event);
        }}
      />
    );
  }
);

RichTextEditorControl.classes = classes;
RichTextEditorControl.displayName = '@mantine/tiptap/RichTextEditorControl';

export interface RichTextEditorControlBaseProps extends RichTextEditorControlProps {
  icon?: React.FC<{ style: React.CSSProperties }>;
}

export function RichTextEditorControlBase({
  className,
  icon: Icon,
  ...others
}: RichTextEditorControlBaseProps & {
  icon: React.FC<{ style: React.CSSProperties }>;
  __pressed?: boolean;
}) {
  const ctx = useRichTextEditorContext();

  return (
    <RichTextEditorControl {...others}>
      <Icon {...ctx.getStyles('controlIcon')} />
    </RichTextEditorControl>
  );
}

RichTextEditorControlBase.displayName = '@mantine/tiptap/RichTextEditorControlBase';

export interface CreateControlProps {
  label: keyof RichTextEditorLabels;
  icon: React.FC<{ style: React.CSSProperties }>;
  isActive?: { name?: string; attributes?: Record<string, any> | string };
  isDisabled?: (editor: any) => boolean;
  getPressed?: (editor: Editor) => boolean | undefined;
  operation: { name: string; attributes?: Record<string, any> | string };
}

function isControlActive(editor: any, isActive: NonNullable<CreateControlProps['isActive']>) {
  return isActive.name
    ? editor.isActive(isActive.name, isActive.attributes)
    : editor.isActive(isActive.attributes);
}

export function createControl({
  label,
  isActive,
  operation,
  icon,
  isDisabled,
  getPressed,
}: CreateControlProps) {
  const Control = (props: RichTextEditorControlBaseProps) => {
    const { editor, labels } = useRichTextEditorContext();
    const _label = labels[label] as string;
    const editorState = useEditorState({
      editor: editor ?? null,
      selector: () => {
        // Read the editor from context rather than the `useEditorState` snapshot.
        // The snapshot is not refreshed when the editor instance transitions from
        // `null` to a real editor (e.g. with `immediatelyRender: false`), so relying
        // on it keeps controls disabled until the first transaction, which usually
        // only fires once the user focuses the editor.
        // `editor.commandManager` is also set to `null` by `editor.destroy()`, which
        // would make `isDisabled?.(editor)` (which typically calls `editor.can()`)
        // throw, taking down the surrounding tree.
        const safeEditor = editor && !editor.isDestroyed ? editor : null;
        const active = safeEditor && isActive ? isControlActive(safeEditor, isActive) : false;
        // Without a usable editor the operation cannot run, so the control must
        // appear disabled regardless of whether a user-provided `isDisabled` exists.
        const disabled = safeEditor ? (isDisabled?.(safeEditor) ?? false) : true;
        return {
          active,
          disabled,
          pressed: safeEditor && !disabled ? getPressed?.(safeEditor) : undefined,
        };
      },
    });

    const { disabled: disabledProp, ...restProps } = props;
    const active = isActive ? (editorState?.active ?? false) : undefined;
    const disabled = (editorState?.disabled ?? true) || !!disabledProp;

    return (
      <RichTextEditorControlBase
        aria-label={_label}
        title={_label}
        active={active}
        __pressed={editorState?.pressed}
        icon={props.icon || icon}
        {...restProps}
        disabled={disabled}
        onClick={() => {
          // Mirror the selector's guard so a click landing during teardown does not
          // invoke commands on a `null`/destroyed editor.
          if (!editor || editor.isDestroyed) {
            return;
          }

          const chain = (editor as any).chain().focus();

          if (typeof chain[operation.name] !== 'function') {
            return;
          }

          chain[operation.name](operation.attributes).run();
        }}
      />
    );
  };

  Control.displayName = `@mantine/tiptap/${label}`;

  return Control;
}
