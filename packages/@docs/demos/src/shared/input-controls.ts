import { ConfiguratorControlOptions } from '@mantinex/demo';

export const inputOnlyControls: ConfiguratorControlOptions[] = [
  {
    type: 'segmented',
    prop: 'variant',
    data: ['default', 'filled', 'unstyled'],
    initialValue: 'default',
    libraryValue: 'default',
  },
  { type: 'size', prop: 'size', initialValue: 'sm', libraryValue: 'sm' },
  { type: 'size', prop: 'radius', initialValue: 'md', libraryValue: 'md' },
  { type: 'boolean', prop: 'disabled', initialValue: false, libraryValue: false },
];

export const inputWrapperOnlyControls: ConfiguratorControlOptions[] = [
  { type: 'string', prop: 'label', initialValue: 'Input label', libraryValue: null },
  { type: 'boolean', prop: 'withAsterisk', initialValue: false, libraryValue: false },
  { type: 'string', prop: 'description', initialValue: 'Input description', libraryValue: null },
  { type: 'size', prop: 'size', initialValue: 'sm', libraryValue: 'sm' },
];

export const inputControls: ConfiguratorControlOptions[] = [
  {
    type: 'segmented',
    prop: 'variant',
    data: ['default', 'filled', 'unstyled'],
    initialValue: 'default',
    libraryValue: 'default',
  },
  { type: 'size', prop: 'size', initialValue: 'sm', libraryValue: 'sm' },
  { type: 'size', prop: 'radius', initialValue: 'md', libraryValue: 'md' },
  { type: 'string', prop: 'label', initialValue: 'Input label', libraryValue: '' },
  { type: 'boolean', prop: 'withAsterisk', initialValue: false, libraryValue: false },
  { type: 'string', prop: 'description', initialValue: 'Input description', libraryValue: '' },
];

export const inputValidationControls: ConfiguratorControlOptions[] = [
  {
    type: 'segmented',
    prop: 'state',
    data: ['error', 'warning', 'success'],
    initialValue: 'error',
    libraryValue: 'error',
  },
  { type: 'boolean', prop: 'withMessage', initialValue: true, libraryValue: false },
  { type: 'boolean', prop: 'withStateTextColor', initialValue: false, libraryValue: false },
];
