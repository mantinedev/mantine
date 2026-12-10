import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Chip } from '../Chip';
import { ChipGroup } from './ChipGroup';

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

  it('gives radio chips a shared name and leaves checkbox chips without one', () => {
    const { container: single } = render(<ChipGroup {...defaultProps} />);
    const names = Array.from(single.querySelectorAll('input')).map((input) =>
      input.getAttribute('name')
    );
    expect(names).toHaveLength(3);
    expect(names[0]).toBeTruthy();
    expect(new Set(names).size).toBe(1);

    const { container: multiple } = render(<ChipGroup multiple {...defaultProps} value={[]} />);
    expect(multiple.querySelector('input')).not.toHaveAttribute('name');
  });

  it('supports name prop', () => {
    const { container } = render(<ChipGroup {...defaultProps} name="test-name" />);
    expect(
      Array.from(container.querySelectorAll('input')).every(
        (input) => input.getAttribute('name') === 'test-name'
      )
    ).toBe(true);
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
});
