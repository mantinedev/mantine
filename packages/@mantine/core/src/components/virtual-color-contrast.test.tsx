import { render } from '@mantine-tests/core';
import { colorsTuple, createTheme, virtualColor } from '../core';
import { Checkbox, Pagination, Slider, Timeline } from './';

const theme = createTheme({
  autoContrast: true,
  primaryColor: 'contrast',
  colors: {
    contrast: virtualColor({ name: 'contrast', light: 'contrast-light', dark: 'contrast-dark' }),
    'contrast-light': colorsTuple('#000'),
    'contrast-dark': colorsTuple('#fff'),
  },
});

describe('@mantine/core/virtual color contrast in components', () => {
  it('uses scheme-aware contrast for checkboxes', () => {
    const { container } = render(<Checkbox label="Checkbox" checked readOnly />, theme);
    expect(container.querySelector('.mantine-Checkbox-root')).toHaveStyle({
      '--checkbox-icon-color': 'var(--mantine-color-contrast-contrast)',
    });
  });

  it('uses scheme-aware contrast for pagination', () => {
    const { container } = render(<Pagination total={3} />, theme);
    expect(container.querySelector('.mantine-Pagination-root')).toHaveStyle({
      '--pagination-active-color': 'var(--mantine-color-contrast-contrast)',
    });
  });

  it('uses scheme-aware contrast for sliders', () => {
    const { container } = render(
      <Slider variant="filled" color="contrast" thumbChildren="1" />,
      theme
    );
    expect(container.querySelector('.mantine-Slider-root')).toHaveStyle({
      '--slider-contrast-color': 'var(--mantine-color-contrast-contrast)',
    });
  });

  it('uses scheme-aware contrast for timelines', () => {
    const { container } = render(
      <Timeline active={0}>
        <Timeline.Item bullet="1">Item</Timeline.Item>
      </Timeline>,
      theme
    );
    expect(container.querySelector('.mantine-Timeline-root')).toHaveStyle({
      '--tl-contrast-color': 'var(--mantine-color-contrast-contrast)',
    });
  });
});
