import { render, renderWithAct, screen, userEvent } from '@mantine-tests/core';
import { TooltipFloating } from './TooltipFloating';

function TargetWithoutMouseCoordinates({ onMouseEnter, ...others }: any) {
  return (
    <button {...others} type="button" onClick={() => onMouseEnter({ chartX: 10, chartY: 20 })}>
      target
    </button>
  );
}

describe('@mantine/core/TooltipFloating', () => {
  it('keeps the pointer label visible on hover but hidden from assistive technology', async () => {
    render(
      <TooltipFloating label="Pointer position">
        <button type="button">Map</button>
      </TooltipFloating>
    );

    const target = screen.getByRole('button', { name: 'Map' });
    const label = screen.getByText('Pointer position');
    await userEvent.tab();
    expect(label).not.toBeVisible();
    await userEvent.hover(target);
    expect(label).toBeVisible();
    expect(label).toHaveAttribute('aria-hidden', 'true');
    expect(target).not.toHaveAttribute('aria-describedby');
    expect(target).toHaveFocus();
    await userEvent.unhover(target);
    expect(label).not.toBeVisible();
  });

  it('hides initially open labels by default and respects explicit aria-hidden', async () => {
    const { rerender } = await renderWithAct(
      <TooltipFloating label="Pointer position" defaultOpened withinPortal={false}>
        <button type="button">Map</button>
      </TooltipFloating>
    );

    expect(screen.getByText('Pointer position')).toHaveAttribute('aria-hidden', 'true');
    rerender(
      <TooltipFloating
        label="Pointer position"
        defaultOpened
        withinPortal={false}
        aria-hidden={false}
      >
        <button type="button">Map</button>
      </TooltipFloating>
    );
    expect(screen.getByText('Pointer position')).toHaveAttribute('aria-hidden', 'false');
  });

  it('uses scheme-aware text contrast for monochrome backgrounds', async () => {
    await renderWithAct(
      <TooltipFloating
        color="monochrome"
        label="Monochrome tooltip"
        defaultOpened
        withinPortal={false}
      >
        <button type="button">Target</button>
      </TooltipFloating>
    );
    expect(screen.getByText('Monochrome tooltip')).toHaveStyle({
      '--tooltip-color': 'var(--mantine-color-monochrome-contrast)',
    });
  });

  it('does not set NaN position when children call onMouseEnter without mouse coordinates', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <TooltipFloating label="test-tooltip" withinPortal={false}>
        <TargetWithoutMouseCoordinates />
      </TooltipFloating>
    );

    await userEvent.click(screen.getByRole('button'));

    const nanWarnings = spy.mock.calls.filter((call) => String(call[0]).includes('NaN'));
    spy.mockRestore();

    expect(nanWarnings).toHaveLength(0);
    expect(screen.getByText('test-tooltip').getAttribute('style')).not.toContain('NaN');
  });
});
