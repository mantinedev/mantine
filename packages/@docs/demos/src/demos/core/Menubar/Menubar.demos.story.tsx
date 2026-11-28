import { renderDemo } from '../../../render-demo';
import * as demos from './index';

export default { title: 'Menubar' };

export const Demo_usage = {
  name: '⭐ Demo: usage',
  render: renderDemo(demos.usage),
};

export const Demo_hover = {
  name: '⭐ Demo: hover',
  render: renderDemo(demos.hover),
};

export const Demo_selectable = {
  name: '⭐ Demo: selectable',
  render: renderDemo(demos.selectable),
};

export const Demo_controlled = {
  name: '⭐ Demo: controlled',
  render: renderDemo(demos.controlled),
};

export const Demo_stylesApi = {
  name: '⭐ Demo: stylesApi',
  render: renderDemo(demos.stylesApi),
};

export const Demo_controller = {
  name: '⭐ Demo: controller',
  render: renderDemo(demos.controller),
};

export const Demo_submenus = {
  name: '⭐ Demo: submenus',
  render: renderDemo(demos.submenus),
};

export const Demo_position = {
  name: '⭐ Demo: position',
  render: renderDemo(demos.position),
};
