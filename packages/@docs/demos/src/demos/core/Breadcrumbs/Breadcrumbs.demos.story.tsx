import { renderDemo } from '../../../render-demo';
import * as demos from './index';

export default { title: 'Breadcrumbs' };

export const Demo_usage = {
  name: '⭐ Demo: usage',
  render: renderDemo(demos.usage),
};

export const Demo_collapse = {
  name: '⭐ Demo: collapse',
  render: renderDemo(demos.collapse),
};

export const Demo_collapseFrom = {
  name: '⭐ Demo: collapseFrom',
  render: renderDemo(demos.collapseFrom),
};
