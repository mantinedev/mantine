import { use } from 'react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Chip } from '../Chip';
import { ChipGroup, ChipGroupContext } from './ChipGroup';

const defaultProps = {
  children: (
    <>
      <Chip value="test-1">test-1</Chip>
      <Chip value="test-2">test-2</Chip>
      <Chip value="test-3">test-3</Chip>
    </>
  ),
};

const getChip = (index: number, type: 'radio' | 'checkbox') => screen.getAllByRole(type)[index];

const clickChip = (index: number, type: 'radio' | 'checkbox') =>
  userEvent.click(getChip(index, type));

describe('@mantine/core/ChipGroup', () => {
  tests.axe([<ChipGroup {...defaultProps} key="1" />]);

  it('sets chip type based on multiple prop', () => {
    const { container: multiple } = render(<ChipGroup multiple {...defaultProps} value={['1']} />);
    const { container: single } = render(<ChipGroup multiple={false} {...defaultProps} />);
    expect(multiple.querySelector('input')).toHaveAttribute('type', 'checkbox');
    expect(single.querySelector('input')).toHaveAttribute('type', 'radio');
  });

  it('submits one value per single-select group under its own name', () => {
    const { container } = render(
      <form>
        <ChipGroup {...defaultProps} defaultValue="test-2" />
        <ChipGroup {...defaultProps} defaultValue="test-3" />
        <ChipGroup name="size" {...defaultProps} defaultValue="test-1" />
      </form>
    );

    const [first, second] = screen.getAllByRole<HTMLInputElement>('radio', { name: 'test-1' });
    expect(first.name).toBeTruthy();
    expect(second.name).toBeTruthy();
    expect(first.name).not.toBe(second.name);
    expect(Array.from(new FormData(container.querySelector('form')!).entries())).toEqual([
      [first.name, 'test-2'],
      [second.name, 'test-3'],
      ['size', 'test-1'],
    ]);
  });

  it('keeps individual checkbox names in multiple groups', () => {
    const { container } = render(
      <form>
        <ChipGroup multiple name="group" defaultValue={['a', 'b']}>
          <Chip value="a">A</Chip>
          <Chip value="b" name="choice">
            B
          </Chip>
        </ChipGroup>
      </form>
    );
    expect(Array.from(new FormData(container.querySelector('form')!).entries())).toEqual([
      ['choice', 'b'],
    ]);
  });

  it('supports existing context providers without a name', () => {
    render(
      <ChipGroupContext value={{ isChipSelected: () => true, onChange: () => {}, multiple: false }}>
        <Chip value="a" name="choice">
          A
        </Chip>
      </ChipGroupContext>
    );
    expect(screen.getByRole('radio', { name: 'A' })).toHaveAttribute('name', 'choice');
  });

  it('supports uncontrolled state when multiple prop is false', async () => {
    render(<ChipGroup {...defaultProps} />);
    expect(
      screen.getAllByRole('radio').every((chip) => chip.getAttribute('checked') === null)
    ).toBe(true);

    await clickChip(0, 'radio');
    expect(getChip(0, 'radio')).toBeChecked();

    await clickChip(1, 'radio');
    expect(getChip(1, 'radio')).toBeChecked();
    expect(getChip(0, 'radio')).not.toBeChecked();
  });

  it('supports uncontrolled state when multiple prop is true', async () => {
    render(<ChipGroup {...defaultProps} multiple />);
    expect(
      screen.getAllByRole('checkbox').every((chip) => chip.getAttribute('checked') === null)
    ).toBe(true);

    await clickChip(0, 'checkbox');
    expect(getChip(0, 'checkbox')).toBeChecked();

    await clickChip(1, 'checkbox');
    expect(getChip(1, 'checkbox')).toBeChecked();
    expect(getChip(0, 'checkbox')).toBeChecked();

    await clickChip(1, 'checkbox');
    expect(getChip(1, 'checkbox')).not.toBeChecked();
    expect(getChip(0, 'checkbox')).toBeChecked();
  });

  it('supports controlled state when multiple prop is false', async () => {
    const spy = jest.fn();
    render(<ChipGroup {...defaultProps} value="test-1" onChange={spy} />);
    await clickChip(1, 'radio');
    expect(spy).toHaveBeenLastCalledWith('test-2');
    await clickChip(2, 'radio');
    expect(spy).toHaveBeenLastCalledWith('test-3');
  });

  it('supports controlled state when multiple prop is true', async () => {
    const spy = jest.fn();
    render(<ChipGroup {...defaultProps} multiple onChange={spy} value={['test-2']} />);
    userEvent.click(screen.getAllByRole('checkbox')[1]);
    await clickChip(1, 'checkbox');
    expect(spy).toHaveBeenLastCalledWith([]);
    await clickChip(2, 'checkbox');
    expect(spy).toHaveBeenLastCalledWith(['test-2', 'test-3']);
  });

  it('preserves numeric values in single-select groups', async () => {
    const onChange = jest.fn();
    render(
      <ChipGroup<false, number> defaultValue={1} onChange={onChange}>
        <Chip value={1}>One</Chip>
        <Chip value={2}>Two</Chip>
      </ChipGroup>
    );

    expect(screen.getByRole('radio', { name: 'One' })).toBeChecked();
    await userEvent.click(screen.getByRole('radio', { name: 'Two' }));
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole('radio', { name: 'Two' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'One' })).not.toBeChecked();
  });

  it('preserves primitive values from custom controls and numeric chips', async () => {
    function CustomControl() {
      const ctx = use(ChipGroupContext);
      return (
        <button type="button" onClick={() => ctx?.onChange(false)}>
          Toggle false
        </button>
      );
    }

    const onChange = jest.fn();
    render(
      <ChipGroup multiple defaultValue={[1]} onChange={onChange}>
        <Chip value={2}>Two</Chip>
        <CustomControl />
      </ChipGroup>
    );

    await userEvent.click(screen.getByRole('checkbox', { name: 'Two' }));
    expect(onChange).toHaveBeenLastCalledWith([1, 2]);
    expect(screen.getByRole('checkbox', { name: 'Two' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Toggle false' }));
    expect(onChange).toHaveBeenLastCalledWith([1, 2, false]);
    await userEvent.click(screen.getByRole('button', { name: 'Toggle false' }));
    expect(onChange).toHaveBeenLastCalledWith([1, 2]);
  });
});
