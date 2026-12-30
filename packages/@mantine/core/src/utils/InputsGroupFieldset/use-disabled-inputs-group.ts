import { Fragment, isValidElement } from 'react';
import { useMantineTheme } from '../../core';
import { STYLE_PROPS_DATA } from '../../core/Box/style-props';

type InputType = 'Checkbox' | 'Switch';
type GroupControl = InputType | 'CheckboxCard' | 'CheckboxIndicator';

export const groupControlTypes = new WeakMap<object, GroupControl>();

const passiveProps = new Set([
  ...Object.keys(STYLE_PROPS_DATA),
  'id',
  'aria-label',
  'aria-labelledby',
  'aria-describedby',
  'className',
  'classNames',
  'color',
  'size',
  'style',
  'styles',
  'unstyled',
  'vars',
  'variant',
  'radius',
  'withBorder',
  'autoContrast',
  'labelPosition',
  'withAsterisk',
  'required',
  'disabled',
  'readOnly',
  'name',
  'value',
  'checked',
  'defaultChecked',
  'indeterminate',
  'onChange',
]);
const textProps = new Set([
  'label',
  'description',
  'error',
  'warning',
  'success',
  'onLabel',
  'offLabel',
]);

function hasPassiveProps(props?: object) {
  return (
    !props ||
    (typeof props === 'object' &&
      Object.entries(props).every(([key, value]) =>
        textProps.has(key)
          ? value == null || ['string', 'number', 'boolean'].includes(typeof value)
          : passiveProps.has(key) || key.startsWith('data-')
      ))
  );
}

function isTextCard(children: React.ReactNode) {
  if (typeof children === 'string' || typeof children === 'number') {
    return true;
  }

  if (!Array.isArray(children) || children.length !== 2 || typeof children[1] !== 'string') {
    return false;
  }

  const indicator = children[0];
  return (
    isValidElement<object>(indicator) &&
    typeof indicator.type === 'function' &&
    groupControlTypes.get(indicator.type) === 'CheckboxIndicator' &&
    hasPassiveProps(indicator.props)
  );
}

function hasOnlyGroupInputs(children: React.ReactNode, type: InputType) {
  let hasInput = false;

  function check(child: React.ReactNode): boolean {
    if (child == null || typeof child === 'boolean') {
      return true;
    }
    if (Array.isArray(child)) {
      return child.every(check);
    }
    if (!isValidElement<{ children?: React.ReactNode }>(child)) {
      return false;
    }
    if (child.type === Fragment) {
      return check(child.props.children);
    }
    if (typeof child.type !== 'function') {
      return false;
    }

    const control = groupControlTypes.get(child.type);
    hasInput = true;
    if (type === 'Checkbox' && control === 'CheckboxCard') {
      const { children: content, ...props } = child.props;
      return isTextCard(content) && hasPassiveProps(props);
    }

    return control === type && hasPassiveProps(child.props);
  }

  return check(children) && hasInput;
}

export function useDisabledInputsGroup(
  type: InputType,
  disabled: boolean | undefined,
  children: React.ReactNode,
  props: object,
  wrapperProps?: object
) {
  const { components } = useMantineTheme();
  return (
    disabled === true &&
    hasPassiveProps(props) &&
    hasPassiveProps(wrapperProps) &&
    hasPassiveProps(components.InputWrapper?.defaultProps) &&
    hasPassiveProps(components.InputLabel?.defaultProps) &&
    hasPassiveProps(components.InputDescription?.defaultProps) &&
    hasPassiveProps(components.InputError?.defaultProps) &&
    hasPassiveProps(components[type]?.defaultProps) &&
    (type !== 'Checkbox' ||
      (hasPassiveProps(components.CheckboxCard?.defaultProps) &&
        hasPassiveProps(components.CheckboxIndicator?.defaultProps) &&
        hasPassiveProps(components.UnstyledButton?.defaultProps))) &&
    hasOnlyGroupInputs(children, type)
  );
}
