import * as icons from '@tabler/icons-react';
import { iconNames } from './icons';

it('includes the full outline set but excludes filled exports', () => {
  const names = iconNames(icons, 'outline', '');
  expect(names.length).toBeGreaterThan(4000);
  expect(names).toContain('Rocket');
  expect(names).not.toContain('RocketFilled');
});

it('includes only icons that have a filled version', () => {
  const names = iconNames(icons, 'filled', '');
  expect(names.length).toBeGreaterThan(900);
  expect(names).toContain('Accessible');
  expect(names).not.toContain('Rocket');
});

it('matches separate words and ranks prefix matches first', () => {
  const names = iconNames(icons, 'outline', 'arrow left');
  expect(names[0]).toBe('ArrowLeft');
  expect(names).toContain('ArrowBigLeft');
});
