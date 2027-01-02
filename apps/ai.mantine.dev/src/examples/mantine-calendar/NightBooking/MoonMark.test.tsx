import { renderToStaticMarkup } from 'react-dom/server';
import { MoonMark } from './MoonMark';

it.each([
  [0.8843497014155741, '3.737'],
  [0.6293399252649379, '3.438'],
])('uses a stable SVG path for moon phase %s', (phase, radius) => {
  expect(renderToStaticMarkup(<MoonMark phase={phase} />)).toContain(`A ${radius} 5`);
});
