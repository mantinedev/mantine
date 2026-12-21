import { renderDemo } from '../../../render-demo';
import * as demos from './index';

export default { title: 'Textarea' };

export const Demo_configurator = {
  name: '⭐ Demo: configurator',
  render: renderDemo(demos.configurator),
};

export const Demo_autosize = {
  name: '⭐ Demo: autosize',
  render: renderDemo(demos.autosize),
};

export const Demo_validationStates = {
  name: '⭐ Demo: validationStates',
  render: renderDemo(demos.validationStates),
};

export const Demo_disabled = {
  name: '⭐ Demo: disabled',
  render: renderDemo(demos.disabled),
};

export const Demo_stylesApi = {
  name: '⭐ Demo: stylesApi',
  render: renderDemo(demos.stylesApi),
};

export const Demo_resize = {
  name: '⭐ Demo: resize',
  render: renderDemo(demos.resize),
};

export const Demo_loading = {
  name: '⭐ Demo: loading',
  render: renderDemo(demos.loading),
};
