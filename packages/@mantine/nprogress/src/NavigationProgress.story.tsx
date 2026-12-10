import type { StoryObj } from '@storybook/nextjs';
import { expect } from 'storybook/test';
import { Button, Group } from '@mantine/core';
import { NavigationProgress } from './NavigationProgress';
import { nprogress } from './nprogress.store';

export default { title: 'NavigationProgress' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <NavigationProgress />
      <Group>
        <Button onClick={nprogress.start}>Start</Button>
        <Button onClick={nprogress.stop}>Stop</Button>
        <Button onClick={() => nprogress.set(95)}>Set 95</Button>
        <Button onClick={nprogress.increment}>Increment</Button>
        <Button onClick={nprogress.decrement}>Decrement</Button>
        <Button onClick={nprogress.complete}>Complete</Button>
      </Group>
    </div>
  );
}

export const LtrInRtl: StoryObj = {
  render: () => (
    <div dir="rtl">
      <NavigationProgress aria-label="Navigation progress" dir="ltr" withinPortal={false} />
      <Button onClick={() => nprogress.set(60)}>Set to 60%</Button>
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Set to 60%' }));

    const section = canvas.getByRole('progressbar', { name: 'Navigation progress' });
    const glow = getComputedStyle(section, '::before');

    await expect(section).toHaveAttribute('aria-valuenow', '60');
    await expect(glow.right).toBe('1px');
    await expect(new DOMMatrixReadOnly(glow.transform).b).toBeGreaterThan(0);
  },
};
