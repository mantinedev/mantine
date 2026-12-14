import { act, renderHook } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { DemoColorProvider } from '../DemoColorProvider';
import type { ConfiguratorControlOptions } from './ConfiguratorDemo';
import { getCodeArray } from './get-code-array';
import { useConfiguratorState } from './use-configurator-state';

const controls: ConfiguratorControlOptions[] = [
  { type: 'color', prop: 'color', initialValue: 'blue', libraryValue: 'blue' },
  { type: 'number', prop: 'size', initialValue: 20, libraryValue: 20, min: 10, max: 40 },
];

function setup() {
  let primaryColor = 'cyan';
  const hook = renderHook(
    () => ({
      first: useConfiguratorState(controls),
      second: useConfiguratorState(controls),
    }),
    {
      wrapper: ({ children }) => (
        <MantineProvider theme={{ primaryColor }}>
          <DemoColorProvider>{children}</DemoColorProvider>
        </MantineProvider>
      ),
    }
  );

  return {
    ...hook,
    setPrimaryColor: (color: string) => {
      primaryColor = color;
      hook.rerender();
    },
  };
}

describe('Configurator demo colors', () => {
  it('uses the docs primary color and shares theme color selections', () => {
    const { result } = setup();
    expect(result.current.first[0].color).toBe('cyan');
    expect(result.current.second[0].color).toBe('cyan');

    act(() => result.current.first[1]('color', 'red'));
    expect(result.current.first[0].color).toBe('red');
    expect(result.current.second[0].color).toBe('red');
  });

  it('keeps custom colors local until another palette selection', () => {
    const { result } = setup();

    act(() => result.current.first[1]('color', '#123456'));
    expect(result.current.first[0].color).toBe('#123456');
    expect(result.current.second[0].color).toBe('cyan');

    act(() => result.current.second[1]('color', 'cyan'));
    expect(result.current.first[0].color).toBe('cyan');
    expect(result.current.second[0].color).toBe('cyan');
  });

  it('discards palette and custom selections when primary color changes without resetting other controls', () => {
    const { result, setPrimaryColor } = setup();

    act(() => result.current.first[1]('size', 30));
    act(() => result.current.first[1]('color', 'red'));
    act(() => result.current.second[1]('color', 'rgba(10, 20, 30, 0.5)'));

    setPrimaryColor('green');
    expect(result.current.first[0]).toEqual({ color: 'green', size: 30 });
    expect(result.current.second[0]).toEqual({ color: 'green', size: 20 });

    setPrimaryColor('cyan');
    expect(result.current.first[0].color).toBe('cyan');
    expect(result.current.second[0].color).toBe('cyan');
  });

  it('keeps selected colors explicit in generated code even when they match the old library default', () => {
    const { result } = setup();
    act(() => result.current.first[1]('color', 'blue'));

    expect(
      getCodeArray({ code: '<Button{{props}} />', controls, state: result.current.first[0] })[0]
        .code
    ).toBe('<Button color="blue" />');
  });

  it('preserves initial values and local selections without a demo color provider', () => {
    const { result } = renderHook(() => useConfiguratorState(controls), {
      wrapper: ({ children }) => <MantineProvider>{children}</MantineProvider>,
    });

    expect(result.current[0].color).toBe('blue');
    act(() => result.current[1]('color', 'red'));
    expect(result.current[0].color).toBe('red');
  });

  it('keeps gradient endpoints and secondary colors independently selectable', () => {
    const { result } = renderHook(
      () => ({
        gradient: useConfiguratorState([
          { type: 'color', prop: 'gradientFrom', initialValue: 'blue', libraryValue: null },
          { type: 'color', prop: 'gradientTo', initialValue: 'cyan', libraryValue: null },
        ]),
        chart: useConfiguratorState([
          ...controls,
          { type: 'color', prop: 'strokeColor', initialValue: 'blue', libraryValue: null },
        ]),
        button: useConfiguratorState(controls),
      }),
      {
        wrapper: ({ children }) => (
          <MantineProvider>
            <DemoColorProvider>{children}</DemoColorProvider>
          </MantineProvider>
        ),
      }
    );

    expect(result.current.gradient[0]).toEqual({ gradientFrom: 'blue', gradientTo: 'cyan' });
    act(() => result.current.gradient[1]('gradientFrom', 'orange'));
    act(() => result.current.chart[1]('strokeColor', 'green'));
    act(() => result.current.button[1]('color', 'red'));

    expect(result.current.gradient[0]).toEqual({ gradientFrom: 'orange', gradientTo: 'cyan' });
    expect(result.current.chart[0]).toEqual({ color: 'red', strokeColor: 'green', size: 20 });
  });
});
