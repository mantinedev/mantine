import { Fragment } from 'react';
import { useId } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  getFontSize,
  MantineFontSize,
  PlaceholderPolymorphicProps,
  rem,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../../core';
import { getInputState } from '../get-input-state';
import {
  InputDescription,
  InputDescriptionCssVariables,
  InputDescriptionProps,
  InputDescriptionStylesNames,
} from '../InputDescription/InputDescription';
import {
  InputError,
  InputErrorCssVariables,
  InputErrorProps,
  InputErrorStylesNames,
} from '../InputError/InputError';
import {
  InputLabel,
  InputLabelCssVariables,
  InputLabelProps,
  InputLabelStylesNames,
} from '../InputLabel/InputLabel';
import {
  InputSuccess,
  InputSuccessCssVariables,
  InputSuccessProps,
  InputSuccessStylesNames,
} from '../InputSuccess/InputSuccess';
import {
  InputWarning,
  InputWarningCssVariables,
  InputWarningProps,
  InputWarningStylesNames,
} from '../InputWarning/InputWarning';
import { InputWrapperContext } from '../InputWrapper.context';
import { getInputOffsets } from './get-input-offsets/get-input-offsets';
import classes from '../Input.module.css';

export type InputWrapperCssVariables = InputLabelCssVariables &
  InputErrorCssVariables &
  InputWarningCssVariables &
  InputSuccessCssVariables &
  InputDescriptionCssVariables;

export type InputWrapperStylesNames =
  | 'root'
  | 'childrenWrapper'
  | InputLabelStylesNames
  | InputDescriptionStylesNames
  | InputErrorStylesNames
  | InputWarningStylesNames
  | InputSuccessStylesNames;

export interface __InputWrapperProps {
  /** Contents of `Input.Label` component. If not set, label is not displayed. */
  label?: React.ReactNode;

  /** Contents of `Input.Description` component. If not set, description is not displayed. */
  description?: React.ReactNode;

  /** Contents of `Input.Error` component. If not set, error is not displayed. */
  error?: React.ReactNode;

  /** Contents of `Input.Warning` component. If not set, warning is not displayed. */
  warning?: React.ReactNode;

  /** Contents of `Input.Success` component. If not set, success is not displayed. */
  success?: React.ReactNode;

  /** Adds required attribute to the input and a red asterisk on the right side of label @default false */
  required?: boolean | undefined;

  /** If set, the required asterisk is displayed next to the label. Overrides `required` prop. Does not add required attribute to the input. @default false */
  withAsterisk?: boolean;

  /** Props passed down to the `Input.Label` component */
  labelProps?: InputLabelProps & DataAttributes & PlaceholderPolymorphicProps;

  /** Props passed down to the `Input.Description` component */
  descriptionProps?: InputDescriptionProps & DataAttributes & PlaceholderPolymorphicProps;

  /** Props passed down to the `Input.Error` component */
  errorProps?: InputErrorProps & DataAttributes & PlaceholderPolymorphicProps;

  /** Props passed down to the `Input.Warning` component */
  warningProps?: InputWarningProps & DataAttributes & PlaceholderPolymorphicProps;

  /** Props passed down to the `Input.Success` component */
  successProps?: InputSuccessProps & DataAttributes & PlaceholderPolymorphicProps;

  /** Render function to wrap the input element. Useful for adding tooltips, popovers, or other wrappers around the input. @default (children) => children */
  inputContainer?: (children: React.ReactNode) => React.ReactNode;

  /** Controls order and visibility of wrapper elements. Only elements included in this array will be rendered. @default ['label', 'description', 'input', 'error'] */
  inputWrapperOrder?: ('label' | 'input' | 'description' | 'error')[];
}

export interface InputWrapperProps
  extends __InputWrapperProps, BoxProps, StylesApiProps<InputWrapperFactory>, ElementProps<'div'> {
  __staticSelector?: string;

  /** Props passed to Styles API context, replaces Input.Wrapper props */
  __stylesApiProps?: Record<string, any>;

  /** Static id used as base to generate `aria-` attributes, by default generates random id */
  id?: string;

  /** Controls the size of the label, description and validation message */
  size?: MantineFontSize;

  /** Root element for the label. Use `'div'` when wrapper contains multiple input elements and you need to handle `htmlFor` manually. @default 'label' */
  labelElement?: 'label' | 'div';

  /** If set, `children` are rendered inside a block `div` with the same spacing from the description and validation message as inputs have. Use with children that are not inputs: `Dropzone`, `SegmentedControl`, `RichTextEditor`, a group of buttons. @default false */
  withBlockChildren?: boolean;
}

export type InputWrapperFactory = Factory<{
  props: InputWrapperProps;
  ref: HTMLDivElement;
  stylesNames: InputWrapperStylesNames;
  vars: InputWrapperCssVariables;
}>;

const defaultProps = {
  labelElement: 'label',
  inputContainer: (children) => children,
  inputWrapperOrder: ['label', 'description', 'input', 'error'],
} satisfies Partial<InputWrapperProps>;

function getMessageSize(size: MantineFontSize | undefined) {
  return size === undefined ? undefined : `calc(${getFontSize(size)} - ${rem(2)})`;
}

const varsResolver = createVarsResolver<InputWrapperFactory>(
  (_, { size, errorProps, warningProps, successProps }) => ({
    label: {
      '--input-label-size': getFontSize(size),
      '--input-asterisk-color': undefined,
    },

    error: {
      '--input-error-size': getMessageSize(errorProps?.size ?? size),
    },

    warning: {
      '--input-warning-size': getMessageSize(warningProps?.size ?? size),
    },

    success: {
      '--input-success-size': getMessageSize(successProps?.size ?? size),
    },

    description: {
      '--input-description-size': getMessageSize(size),
    },
  })
);

export const InputWrapper = factory<InputWrapperFactory>((_props) => {
  const props = useProps('InputWrapper', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    size,
    variant,
    __staticSelector,
    inputContainer,
    inputWrapperOrder,
    label,
    error,
    warning,
    success,
    description,
    labelProps,
    descriptionProps,
    errorProps,
    warningProps,
    successProps,
    labelElement,
    withBlockChildren,
    children,
    withAsterisk,
    id,
    required,
    __stylesApiProps,
    mod,
    attributes,
    ...others
  } = props;

  const getStyles = useStyles<InputWrapperFactory>({
    name: ['InputWrapper', __staticSelector],
    props: __stylesApiProps || props,
    classes,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const sharedProps = {
    size,
    variant,
    __staticSelector,
  };

  const idBase = useId(id);
  const isRequired = typeof withAsterisk === 'boolean' ? withAsterisk : required;
  const state = getInputState(error, warning, success);
  const message = state && props[state];
  const messageProps =
    state && { error: errorProps, warning: warningProps, success: successProps }[state];
  const messageId = state && (messageProps?.id || `${idBase}-${state}`);
  const descriptionId = descriptionProps?.id || `${idBase}-description`;
  const inputId = idBase;
  const hasMessage = !!message && typeof message !== 'boolean';
  const hasDescription = !!description;
  const messageRendered = hasMessage && inputWrapperOrder.includes('error');
  const descriptionRendered = hasDescription && inputWrapperOrder.includes('description');
  const describedBy =
    [messageRendered && messageId, descriptionRendered && descriptionId]
      .filter(Boolean)
      .join(' ') || undefined;
  const labelId = labelProps?.id || `${idBase}-label`;

  const _label = label && (
    <InputLabel
      key="label"
      labelElement={labelElement}
      id={labelId}
      htmlFor={inputId}
      required={isRequired}
      {...sharedProps}
      {...labelProps}
    >
      {label}
    </InputLabel>
  );

  const _description = hasDescription && (
    <InputDescription
      key="description"
      {...descriptionProps}
      {...sharedProps}
      size={descriptionProps?.size || sharedProps.size}
      id={descriptionProps?.id || descriptionId}
    >
      {description}
    </InputDescription>
  );

  const offsets = getInputOffsets(inputWrapperOrder, {
    hasDescription,
    hasError: hasMessage,
  });

  const _input = withBlockChildren ? (
    <Box
      key="input"
      mod={{ 'offset-top': offsets.offsetTop, 'offset-bottom': offsets.offsetBottom }}
      {...getStyles('childrenWrapper')}
    >
      {inputContainer(children)}
    </Box>
  ) : (
    <Fragment key="input">{inputContainer(children)}</Fragment>
  );

  const renderMessage = () => {
    if (!hasMessage) {
      return null;
    }

    const sharedMessageProps = {
      ...sharedProps,
      size: messageProps?.size ?? sharedProps.size,
      id: messageId,
    };

    switch (state) {
      case 'error':
        return (
          <InputError key="error" {...errorProps} {...sharedMessageProps}>
            {error}
          </InputError>
        );
      case 'warning':
        return (
          <InputWarning key="warning" {...warningProps} {...sharedMessageProps}>
            {warning}
          </InputWarning>
        );
      case 'success':
        return (
          <InputSuccess key="success" {...successProps} {...sharedMessageProps}>
            {success}
          </InputSuccess>
        );
      default:
        return null;
    }
  };

  const content = inputWrapperOrder.map((part) => {
    switch (part) {
      case 'label':
        return _label;
      case 'input':
        return _input;
      case 'description':
        return _description;
      case 'error':
        return renderMessage();
      default:
        return null;
    }
  });

  return (
    <InputWrapperContext
      value={{
        getStyles,
        describedBy,
        inputId,
        labelId: _label && inputWrapperOrder.includes('label') ? labelId : undefined,
        ...offsets,
      }}
    >
      <Box
        variant={variant}
        size={size}
        mod={[state, mod]}
        id={labelElement === 'label' ? undefined : id}
        {...getStyles('root')}
        {...others}
      >
        {content}
      </Box>
    </InputWrapperContext>
  );
});

InputWrapper.classes = classes;
InputWrapper.varsResolver = varsResolver;
InputWrapper.displayName = '@mantine/core/InputWrapper';
