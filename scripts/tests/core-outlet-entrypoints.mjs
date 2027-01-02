import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from '@mantine/core';

const cjs = createRequire(import.meta.url)('@mantine/core');

for (const [format, core] of Object.entries({ esm, cjs })) {
  for (const name of ['Modal', 'Drawer']) {
    const outlet = core[name].Outlet;
    assert.equal(typeof outlet, 'function', `${format}: ${name}.Outlet must be a component`);
    assert.equal(outlet, core[`${name}Outlet`], `${format}: ${name}.Outlet must match its export`);
  }
}
