import { useState } from 'react';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  externalInputFill,
  focusedAutofill,
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  tests,
} from '@mantine-tests/core';
import { TagsInput, TagsInputProps, TagsInputStylesNames } from './TagsInput';
import { useTagsInput } from './use-tags-input/use-tags-input';

const defaultProps: TagsInputProps = {
  ...inputDefaultProps,
  data: ['test-1', 'test-2'],
};

describe('@mantine/core/TagsInput', () => {
  tests.axe([
    <TagsInput aria-label="test-label" data={['test-1', 'test-2']} key="1" />,
    <TagsInput label="test-label" data={['test-1', 'test-2']} key="2" />,
    <TagsInput label="test-label" error data={['test-1', 'test-2']} key="3" />,
    <TagsInput
      label="test-label"
      error="test-error"
      id="test"
      data={['test-1', 'test-2']}
      key="4"
    />,
    <TagsInput
      label="test-label"
      description="test-description"
      data={['test-1', 'test-2']}
      key="5"
    />,
  ]);

  tests.itSupportsSystemProps<TagsInputProps, TagsInputStylesNames>({
    component: TagsInput,
    props: defaultProps,
    displayName: '@mantine/core/TagsInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<TagsInputProps>({
    component: TagsInput,
    props: defaultProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<TagsInputProps>({
    component: TagsInput,
    props: defaultProps,
    componentName: 'TagsInput',
  });

  it('associates duplicate read-only tags only while the draft is empty', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const props = { label: 'Saved', value: ['Pear', 'Pear'], allowDuplicates: true, onChange };
    const { rerender } = render(<TagsInput {...props} readOnly searchValue="wood" />);
    const field = screen.getByRole('textbox', { name: 'Saved' });
    await user.tab();
    expect(field).toHaveValue('wood');
    expect(field).not.toHaveAttribute('aria-describedby');
    rerender(<TagsInput {...props} readOnly searchValue="" />);
    expect(field).toHaveAccessibleDescription('Pear Pear');
    await user.keyboard('{Backspace}{Enter},');
    expect(onChange).not.toHaveBeenCalled();
    expect(field).toHaveFocus();
    rerender(<TagsInput {...props} />);
    expect(screen.getByRole('textbox')).toBe(field);
    expect(field).not.toHaveAttribute('aria-describedby');
  });

  it('references the rendered overflow summary without adding omitted tag names', () => {
    const props = {
      value: ['Pear', 'Lime', 'Fig'],
      readOnly: true,
      maxDisplayedValuesContent: (count: number) => `${count} autres`,
    };
    const { rerender } = render(<TagsInput {...props} maxDisplayedValues={1} />);
    const field = screen.getByRole('textbox');
    expect(field).toHaveAccessibleDescription('Pear 2 autres');
    rerender(<TagsInput {...props} maxDisplayedValues={0} />);
    expect(field).toHaveAccessibleDescription('3 autres');
    rerender(<TagsInput {...props} attributes={{ inputField: { title: 'Summary' } }} />);
    expect(field).not.toHaveAttribute('aria-describedby');
    expect(field).toHaveAccessibleDescription('Summary');
  });

  it('does not link an arbitrary overflow element or let it duplicate the saved tag id', () => {
    render(
      <TagsInput
        value={['Pear', 'Lime']}
        readOnly
        maxDisplayedValues={1}
        maxDisplayedValuesContent={<span>Details</span>}
        attributes={{ pill: { id: 'saved' } }}
      />
    );
    const field = screen.getByRole('textbox');
    expect(field).toHaveAttribute('aria-describedby', 'saved');
    expect(field).toHaveAccessibleDescription('Pear');
    expect(document.querySelectorAll('#saved')).toHaveLength(1);
    expect(screen.getByText('Details')).toBeInTheDocument();
  });

  it('keeps a tag that names the field when the wrapper label is absent or omitted', () => {
    const props = {
      id: 'fruit',
      'aria-labelledby': 'fruit-label',
      attributes: { pill: { id: 'fruit-label' } },
      value: ['Pear'],
    };
    const { rerender } = render(<TagsInput {...props} />);
    const field = screen.getByRole('textbox', { name: 'Pear' });
    rerender(<TagsInput {...props} readOnly />);
    expect(field).toHaveAccessibleName('Pear');
    expect(field).not.toHaveAttribute('aria-describedby');
    rerender(<TagsInput {...props} label="Saved" inputWrapperOrder={['input']} readOnly />);
    expect(field).toHaveAccessibleName('Pear');
    rerender(<TagsInput {...props} label="Saved" readOnly />);
    expect(field).toHaveAccessibleName('Saved');
    expect(field).toHaveAccessibleDescription('Pear');
    expect(document.querySelectorAll('#fruit-label')).toHaveLength(1);
  });

  it('reserves a feedback id only while the feedback is rendered', () => {
    const props = {
      label: 'Fruit',
      attributes: { pill: { id: 'note' } },
      successProps: { id: 'note' },
      success: 'Saved',
      value: ['Pear'],
      readOnly: true,
    };
    const { rerender } = render(<TagsInput {...props} />);
    const field = screen.getByRole('textbox', { name: 'Fruit' });
    expect(field).toHaveAccessibleDescription('Saved Pear');
    expect(document.querySelectorAll('#note')).toHaveLength(1);
    rerender(<TagsInput {...props} warning="Check" warningProps={{ id: 'note' }} />);
    expect(field).toHaveAccessibleDescription('Check Pear');
    expect(document.querySelectorAll('#note')).toHaveLength(1);
    rerender(<TagsInput {...props} warning="Check" />);
    expect(field).toHaveAccessibleDescription('Check Pear');
    expect(document.getElementById('note')).toHaveTextContent('Pear');
    rerender(<TagsInput {...props} error="Retry" />);
    expect(field).toHaveAccessibleDescription('Retry Pear');
    expect(document.getElementById('note')).toHaveTextContent('Pear');
    rerender(<TagsInput {...props} inputWrapperOrder={['label', 'input']} />);
    expect(field).toHaveAttribute('aria-describedby', 'note');
  });

  it('correctly handles custom isDuplicate', async () => {
    const user = userEvent.setup();
    render(
      <TagsInput
        role="combobox"
        data={['test-1']}
        isDuplicate={(value) => value.startsWith('test')}
      />
    );

    const input = screen.getByRole('combobox');

    await user.type(input, 'test-2');
    await user.keyboard('{Enter}');

    expect(screen.queryByText('test-2')).not.toBeInTheDocument();
  });

  it('calls onMaxTags when maxTags limit is reached', async () => {
    const onMaxTags = jest.fn();
    render(<TagsInput maxTags={2} onMaxTags={onMaxTags} />);
    const user = userEvent.setup();
    const input = screen.getByRole('textbox');

    await user.type(input, 'test-1{Enter}');
    await user.type(input, 'test-2{Enter}');
    expect(onMaxTags).not.toHaveBeenCalled();

    await user.type(input, 'test-3{Enter}');
    expect(onMaxTags).toHaveBeenCalledWith('test-3');
  });

  it('supports renderPill prop', () => {
    const { container } = render(
      <TagsInput
        defaultValue={['React', 'Angular']}
        renderPill={({ value }) => <span className="test-pill">{value}</span>}
      />
    );

    expect(container.querySelectorAll('.test-pill')).toHaveLength(2);
    expect(container.querySelectorAll('.test-pill')[0]).toHaveTextContent('React');
    expect(container.querySelectorAll('.test-pill')[1]).toHaveTextContent('Angular');
  });

  it('handles default split chars (comma)', async () => {
    render(<TagsInput />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'React,');
    expect(screen.getByText('React')).toBeInTheDocument();

    await userEvent.type(input, 'Angular,');
    expect(screen.getByText('Angular')).toBeInTheDocument();

    await userEvent.type(input, 'Vue{Enter}');
    expect(screen.getByText('Vue')).toBeInTheDocument();
  });

  it('handles custom split chars', async () => {
    render(<TagsInput splitChars={[';', '|']} />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'React;');
    expect(screen.getByText('React')).toBeInTheDocument();

    await userEvent.type(input, 'Angular|');
    expect(screen.getByText('Angular')).toBeInTheDocument();

    await userEvent.type(input, 'Vue{Enter}');
    expect(screen.getByText('Vue')).toBeInTheDocument();
  });

  it('treats split chars literally, including characters that are special in a regex', async () => {
    render(<TagsInput splitChars={[' ', '-', ',']} />);
    const input = screen.getByRole('textbox');

    await userEvent.click(input);
    await userEvent.paste('C++ AT&T-C#');

    expect(screen.getByText('C++')).toBeInTheDocument();
    expect(screen.getByText('AT&T')).toBeInTheDocument();
    expect(screen.getByText('C#')).toBeInTheDocument();
  });

  it('does not throw when split chars form an out of order range', async () => {
    render(<TagsInput splitChars={[',', '-', ' ']} />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'React-');
    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it('handles paste with split chars', async () => {
    render(<TagsInput />);
    const input = screen.getByRole('textbox');

    await userEvent.click(input);
    await userEvent.paste('React,Angular,Vue');

    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Angular')).toBeInTheDocument();
    expect(screen.getByText('Vue')).toBeInTheDocument();
  });

  it('removes last tag with Backspace', async () => {
    render(<TagsInput defaultValue={['React', 'Angular', 'Vue']} />);
    const input = screen.getByRole('textbox');

    await userEvent.click(input);
    await userEvent.keyboard('{Backspace}');

    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Angular')).toBeInTheDocument();
    expect(screen.queryByText('Vue')).not.toBeInTheDocument();
  });

  it('edits a whitespace draft before removing the last tag with Backspace', async () => {
    const user = userEvent.setup();
    const onRemove = jest.fn();
    render(<TagsInput defaultValue={['echo']} onRemove={onRemove} />);
    const input = screen.getByRole('textbox');
    await user.type(input, ' {Backspace}');
    expect(input).toHaveValue('');
    expect(onRemove).not.toHaveBeenCalled();
    expect(screen.getByText('echo')).toBeInTheDocument();

    await user.keyboard('{Backspace}');
    expect(onRemove).toHaveBeenCalledWith('echo');
    expect(screen.queryByText('echo')).not.toBeInTheDocument();
  });

  it('accepts value on blur when acceptValueOnBlur is true', async () => {
    render(<TagsInput acceptValueOnBlur />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'React');
    await userEvent.tab();

    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it('does not accept value on blur when acceptValueOnBlur is false', async () => {
    render(<TagsInput acceptValueOnBlur={false} />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'React');
    await userEvent.tab();

    expect(screen.queryByText('React')).not.toBeInTheDocument();
  });

  it('allows duplicate tags when allowDuplicates is true', async () => {
    render(<TagsInput allowDuplicates />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'React{Enter}');
    await userEvent.type(input, 'React{Enter}');

    expect(screen.getAllByText('React')).toHaveLength(2);
  });

  it('prevents duplicate tags by default', async () => {
    render(<TagsInput />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'React{Enter}');
    await userEvent.type(input, 'React{Enter}');

    expect(screen.getAllByText('React')).toHaveLength(1);
  });

  it('calls onRemove when tag is removed', async () => {
    const onRemove = jest.fn();
    const { container } = render(
      <TagsInput defaultValue={['React', 'Angular']} onRemove={onRemove} />
    );

    const removeButtons = container.querySelectorAll('.mantine-Pill-remove');
    await userEvent.click(removeButtons[0] as HTMLElement);

    expect(onRemove).toHaveBeenCalledWith('React');
  });

  it('calls onClear when clear button is clicked', async () => {
    const onClear = jest.fn();
    const { container } = render(
      <TagsInput defaultValue={['React', 'Angular']} clearable onClear={onClear} />
    );

    const clearButton = container.querySelector('.mantine-InputClearButton-root') as HTMLElement;
    await userEvent.click(clearButton);

    expect(onClear).toHaveBeenCalled();
  });

  it('adds tag on Enter key', async () => {
    render(<TagsInput />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'React{Enter}');

    expect(screen.getByText('React')).toBeInTheDocument();
  });

  it('removes an option from the dropdown after selecting it when its value differs from its label', async () => {
    const data = [
      { value: '1', label: 'Apple' },
      { value: '2', label: 'Banana' },
    ];
    render(<TagsInput aria-label="test-label" data={data} dropdownOpened />);

    await userEvent.click(screen.getByRole('option', { name: 'Apple' }));

    expect(screen.queryByRole('option', { name: 'Apple' })).not.toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Banana' })).toBeInTheDocument();
  });

  it('keeps a read-only draft focusable and submits only the tags from the store', async () => {
    const onChange = jest.fn();
    function Field({ readOnly }: { readOnly?: boolean }) {
      const store = useTagsInput({
        defaultValue: ['Glass'],
        defaultSearchValue: 'wood',
        dropdownOpened: true,
        onChange,
      });
      return (
        <form>
          <TagsInput
            label="Saved draft"
            name="materials"
            data={['Wood']}
            store={store}
            readOnly={readOnly}
          />
        </form>
      );
    }

    const { container, rerender } = render(<Field />);
    const input = screen.getByRole('combobox', { expanded: true });
    await userEvent.tab();
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', screen.getByRole('option').id);

    rerender(<Field readOnly />);
    expect(screen.getByRole('textbox', { name: 'Saved draft' })).toBe(input);
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('readonly');
    expect(input).not.toHaveAttribute('role');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(input).toHaveAttribute('data-expanded', 'true');
    expect(input).toHaveAttribute('data-mantine-stop-propagation', 'true');
    expect(input).not.toHaveAttribute('aria-haspopup');
    expect(input).not.toHaveAttribute('aria-expanded');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(input).not.toHaveAttribute('aria-autocomplete');
    await userEvent.keyboard(',{Tab}');
    expect(input).toHaveValue('wood');
    expect(onChange).not.toHaveBeenCalled();
    expect(new FormData(container.querySelector('form')!).getAll('materials')).toEqual(['Glass']);

    rerender(<Field />);
    expect(screen.getByRole('combobox', { expanded: true })).toBe(input);
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
  });

  it('keeps a disabled-only field a combobox and a disabled read-only field a textbox', () => {
    const { rerender } = render(<TagsInput disabled />);
    expect(screen.getByRole('combobox', { expanded: false })).toBeDisabled();
    rerender(<TagsInput disabled readOnly />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('prevents changes when readOnly is true', async () => {
    render(<TagsInput defaultValue={['React']} readOnly />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'Angular{Enter}');

    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.queryByText('Angular')).not.toBeInTheDocument();
  });

  it.each(['{Enter}', ',', '{Tab}'])('does not commit a read-only draft on %s', async (key) => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const onOptionSubmit = jest.fn();
    render(
      <TagsInput
        name="materials"
        readOnly
        defaultValue={['Glass']}
        defaultSearchValue="wood"
        onChange={onChange}
        onOptionSubmit={onOptionSubmit}
      />
    );
    const input = screen.getByRole('textbox');
    await user.click(input);
    await user.keyboard(key);
    expect(onChange).not.toHaveBeenCalled();
    expect(onOptionSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue('wood');
    expect(document.querySelector('input[name="materials"]')).toHaveValue('Glass');
  });

  it('opens on mouse press on the wrapper or field when openOnFocus is false', async () => {
    const user = userEvent.setup();
    render(<TagsInput {...defaultProps} openOnFocus={false} />);
    const input = screen.getByRole('combobox');
    await user.tab();
    expect(screen.queryByRole('listbox')).toBeNull();
    for (const target of [input, input.closest('[data-pills]')!]) {
      await user.pointer({ target, keys: '[MouseLeft>]' });
      expect(screen.getByRole('listbox')).toBeVisible();
      await user.pointer('[/MouseLeft]');
      expect(input).toHaveAttribute('aria-expanded', 'true');
      await user.keyboard('{Escape}');
    }
  });

  it('does not open the dropdown when readOnly is set', async () => {
    const onDropdownOpen = jest.fn();
    render(<TagsInput {...defaultProps} readOnly onDropdownOpen={onDropdownOpen} />);
    await userEvent.click(screen.getByRole('textbox'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it('prevents tag removal when readOnly is true', () => {
    const { container } = render(<TagsInput defaultValue={['React', 'Angular']} readOnly />);

    expect(container.querySelectorAll('.mantine-Pill-remove')).toHaveLength(0);
  });

  it('does not add tags on paste when readOnly is true', async () => {
    const onChange = jest.fn();
    render(<TagsInput defaultValue={['React']} readOnly onChange={onChange} />);
    const input = screen.getByRole('textbox');

    await userEvent.click(input);
    await userEvent.paste('Angular,Vue');

    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.queryByText('Angular')).not.toBeInTheDocument();
    expect(screen.queryByText('Vue')).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('prevents duplicate tags with case-insensitive check using default splitChars', async () => {
    const user = userEvent.setup();
    const onDuplicate = jest.fn();
    render(<TagsInput role="combobox" data={[]} onDuplicate={onDuplicate} />);

    const input = screen.getByRole('combobox');

    await user.type(input, 'One,');
    await user.type(input, 'one,');
    await user.type(input, 'ONE,');

    expect(screen.getByText('One')).toBeInTheDocument();
    expect(screen.queryAllByText('one')).toHaveLength(0);
    expect(screen.queryAllByText('ONE')).toHaveLength(0);
    expect(onDuplicate).toHaveBeenCalledTimes(2);
    expect(onDuplicate).toHaveBeenCalledWith('one');
    expect(onDuplicate).toHaveBeenCalledWith('ONE');
  });

  it('prevents duplicate tags with case-insensitive check using custom splitChars', async () => {
    const user = userEvent.setup();
    const onDuplicate = jest.fn();
    render(<TagsInput role="combobox" data={[]} splitChars={['|']} onDuplicate={onDuplicate} />);

    const input = screen.getByRole('combobox');

    await user.type(input, 'One|');
    await user.type(input, 'one|');
    await user.type(input, 'ONE|');

    expect(screen.getByText('One')).toBeInTheDocument();
    expect(screen.queryAllByText('one')).toHaveLength(0);
    expect(screen.queryAllByText('ONE')).toHaveLength(0);
    expect(onDuplicate).toHaveBeenCalledTimes(2);
    expect(onDuplicate).toHaveBeenCalledWith('one');
    expect(onDuplicate).toHaveBeenCalledWith('ONE');
  });

  it('prevents duplicate tags when using Enter with custom splitChars', async () => {
    const user = userEvent.setup();
    const onDuplicate = jest.fn();
    render(<TagsInput role="combobox" data={[]} splitChars={['|']} onDuplicate={onDuplicate} />);

    const input = screen.getByRole('combobox');

    await user.type(input, 'One');
    await user.keyboard('{Enter}');
    expect(screen.getByText('One')).toBeInTheDocument();

    await user.type(input, 'one');
    await user.keyboard('{Enter}');
    expect(screen.queryAllByText('one')).toHaveLength(0);

    await user.type(input, 'TWO');
    await user.keyboard('{Enter}');
    expect(screen.getByText('TWO')).toBeInTheDocument();

    expect(onDuplicate).toHaveBeenCalledTimes(1);
    expect(onDuplicate).toHaveBeenCalledWith('one');
  });

  it('correctly handles custom isDuplicate with splitChars', async () => {
    const user = userEvent.setup();
    const onDuplicate = jest.fn();
    render(
      <TagsInput
        role="combobox"
        data={[]}
        splitChars={['|']}
        isDuplicate={(value) => value.startsWith('test')}
        onDuplicate={onDuplicate}
      />
    );

    const input = screen.getByRole('combobox');

    await user.type(input, 'test-1|');
    await user.type(input, 'test-2|');
    await user.type(input, 'hello|');

    expect(screen.queryByText('test-1')).not.toBeInTheDocument();
    expect(screen.queryByText('test-2')).not.toBeInTheDocument();
    expect(screen.getByText('hello')).toBeInTheDocument();
    expect(onDuplicate).toHaveBeenCalledTimes(2);
    expect(onDuplicate).toHaveBeenCalledWith('test-1');
    expect(onDuplicate).toHaveBeenCalledWith('test-2');
  });

  it('allows duplicate tags when allowDuplicates is true with splitChars', async () => {
    const user = userEvent.setup();
    render(<TagsInput role="combobox" data={[]} splitChars={['|']} allowDuplicates />);

    const input = screen.getByRole('combobox');

    await user.type(input, 'One|');
    await user.type(input, 'one|');
    await user.type(input, 'ONE|');

    const tags = screen.queryAllByText(/^(One|one|ONE)$/);
    expect(tags).toHaveLength(3);
  });

  describe('withPillsReorder', () => {
    function Controlled({
      onChangeSpy,
      renderPill,
    }: {
      onChangeSpy?: (value: string[]) => void;
      renderPill?: TagsInputProps['renderPill'];
    }) {
      const [value, setValue] = useState(['a', 'b', 'c']);
      return (
        <TagsInput
          {...defaultProps}
          data={[]}
          withPillsReorder
          renderPill={renderPill}
          value={value}
          onChange={(next) => {
            setValue(next);
            onChangeSpy?.(next);
          }}
        />
      );
    }

    const getPills = () =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-mantine-pill-index]'));

    it('keeps pills out of the tab order and exposes aria-keyshortcuts', () => {
      render(<Controlled />);
      const pills = getPills();
      expect(pills).toHaveLength(3);
      pills.forEach((pill) => {
        expect(pill).toHaveAttribute('tabindex', '-1');
        expect(pill).toHaveAttribute('aria-keyshortcuts', 'Alt+ArrowLeft Alt+ArrowRight');
      });
    });

    it('keeps the last tag reachable without announcing unavailable moves', async () => {
      render(<TagsInput defaultValue={['Gold', 'Blue']} withPillsReorder />);
      const field = screen.getByRole('textbox');
      act(() => field.focus());
      await userEvent.keyboard('{Backspace}{ArrowLeft}');
      const tag = screen.getByRole('group', { name: 'Gold' });
      expect(tag).toHaveFocus();
      expect(tag).not.toHaveAttribute('aria-keyshortcuts');
      await userEvent.keyboard('{ArrowRight}Blue{Enter}');
      expect(tag).toHaveAttribute('aria-keyshortcuts', 'Alt+ArrowLeft Alt+ArrowRight');
    });

    it('preserves authored shortcuts when the other tags are hidden', () => {
      render(
        <TagsInput
          defaultValue={['Gold', 'Blue']}
          maxDisplayedValues={1}
          withPillsReorder
          attributes={{ pill: { 'aria-keyshortcuts': 'F2' } }}
        />
      );
      expect(getPills()[0]).toHaveAttribute('aria-keyshortcuts', 'F2');
    });

    it('does not enable reorder when disabled or readOnly', () => {
      const { rerender } = render(
        <TagsInput {...defaultProps} value={['a', 'b']} withPillsReorder disabled />
      );
      expect(getPills()).toHaveLength(0);
      rerender(<TagsInput {...defaultProps} value={['a', 'b']} withPillsReorder readOnly />);
      expect(getPills()).toHaveLength(0);
    });

    it('reorders pills with Alt+Arrow keys and follows focus', async () => {
      const spy = jest.fn();
      render(<Controlled onChangeSpy={spy} />);
      getPills()[0].focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
      expect(spy).toHaveBeenLastCalledWith(['b', 'a', 'c']);
      expect(getPills()[1]).toHaveFocus();
      expect(getPills()[1]).toHaveAccessibleName('a');
    });

    it('follows the other tag when the user moves to it before the swap is accepted', async () => {
      const onChange = jest.fn();
      const view = (value: string[]) => (
        <TagsInput value={value} onChange={onChange} withPillsReorder />
      );
      const { rerender } = render(view(['a', 'b']));
      getPills()[0].focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}{ArrowRight}');
      expect(onChange).toHaveBeenCalledWith(['b', 'a']);
      expect(getPills()[1]).toHaveFocus();
      rerender(view(['b', 'a']));
      expect(getPills()[0]).toHaveAccessibleName('b');
      expect(getPills()[0]).toHaveFocus();
    });

    it('respects an explicit blur inside onChange', async () => {
      render(<Controlled onChangeSpy={() => getPills()[0].blur()} />);
      getPills()[0].focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
      expect(getPills()[1]).toHaveAccessibleName('a');
      expect(document.body).toHaveFocus();
    });

    it('follows the requested position when reordering duplicate tags', async () => {
      render(<TagsInput defaultValue={['a', 'a']} allowDuplicates withPillsReorder />);
      getPills()[0].focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
      expect(getPills()[1]).toHaveFocus();
    });

    it('keeps focus on the moved tag when the shortcut starts inside a custom tag', async () => {
      render(
        <Controlled
          renderPill={({ value, reorderProps }) => (
            <span {...reorderProps} aria-label={value}>
              <input aria-label={`Edit ${value}`} />
            </span>
          )}
        />
      );
      screen.getByRole('textbox', { name: 'Edit a' }).focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
      expect(getPills()[1]).toHaveAccessibleName('a');
      expect(getPills()[1]).toHaveFocus();
    });

    it('keeps focus in the field focused by onChange during a reorder', async () => {
      render(
        <>
          <Controlled onChangeSpy={() => screen.getByRole('textbox', { name: 'Note' }).focus()} />
          <input aria-label="Note" />
        </>
      );
      getPills()[0].focus();
      await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
      expect(getPills()[1]).toHaveAccessibleName('a');
      expect(screen.getByRole('textbox', { name: 'Note' })).toHaveFocus();
    });

    it('preserves focus moved to an editable document body during a reorder', async () => {
      document.body.setAttribute('contenteditable', 'plaintext-only');
      try {
        render(<Controlled onChangeSpy={() => document.body.focus()} />);
        getPills()[0].focus();
        await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
        expect(getPills()[1]).toHaveAccessibleName('a');
        expect(document.body).toHaveFocus();
      } finally {
        document.body.removeAttribute('contenteditable');
      }
    });

    it('focuses the last pill when ArrowLeft is pressed in the empty input', async () => {
      render(<Controlled />);
      const input = screen.getByRole('combobox');
      act(() => input.focus());
      await userEvent.keyboard('{ArrowLeft}');
      const pills = getPills();
      expect(pills[pills.length - 1]).toHaveFocus();
    });

    it('navigates between pills with bare ArrowLeft / ArrowRight', async () => {
      render(<Controlled />);
      const pills = getPills();
      pills[2].focus();
      await userEvent.keyboard('{ArrowLeft}');
      expect(pills[1]).toHaveFocus();
      await userEvent.keyboard('{ArrowRight}');
      expect(pills[2]).toHaveFocus();
    });

    it('returns focus to the input on ArrowRight from the last pill, even when renderPill contains another input', async () => {
      const renderPill: TagsInputProps['renderPill'] = ({ value, reorderProps }) => (
        <span {...reorderProps} data-testid={`custom-pill-${value}`}>
          <input data-testid={`pill-input-${value}`} aria-label={`pill-${value}`} />
        </span>
      );
      render(<Controlled renderPill={renderPill} />);
      const pills = getPills();
      pills[pills.length - 1].focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(screen.getByRole('combobox')).toHaveFocus();
    });
  });

  describe('external input changes (autofill)', () => {
    it('does not display phantom text', async () => {
      render(<TagsInput {...defaultProps} name="test" />);
      await externalInputFill(screen.getByRole('combobox'), 'test-1');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
    });

    it('does not turn an external fill into a tag on blur', async () => {
      render(<TagsInput {...defaultProps} name="test" acceptValueOnBlur />);
      await externalInputFill(screen.getByRole('combobox'), 'test-1');
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.tab();
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
    });

    it('does not interfere with typing', async () => {
      render(<TagsInput {...defaultProps} name="test" />);
      await userEvent.type(screen.getByRole('combobox'), 'new-tag{enter}');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(document.querySelector('input[name="test"]')).toHaveValue('new-tag');
    });

    it('does not add a tag while typing without submitting', async () => {
      render(<TagsInput {...defaultProps} name="test" />);
      await userEvent.type(screen.getByRole('combobox'), 'new-tag');
      expect(screen.getByRole('combobox')).toHaveValue('new-tag');
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
    });
  });

  describe('autofill suggestion picked in the focused input', () => {
    const autofill = (value: string, inputType?: string) =>
      focusedAutofill(screen.getByRole('combobox'), value, inputType);

    it('adds a tag from an input event without inputType (Chrome, Safari)', async () => {
      const spy = jest.fn();
      render(<TagsInput {...defaultProps} name="test" onChange={spy} />);
      await autofill('user@example.com');
      expect(spy).toHaveBeenLastCalledWith(['user@example.com']);
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(document.querySelector('input[name="test"]')).toHaveValue('user@example.com');
    });

    it('adds a tag from an insertReplacementText input event (Firefox, datalist)', async () => {
      render(<TagsInput {...defaultProps} name="test" />);
      await autofill('user@example.com', 'insertReplacementText');
      expect(screen.getByRole('combobox')).toHaveValue('');
      expect(document.querySelector('input[name="test"]')).toHaveValue('user@example.com');
    });

    it('splits the autofilled value with splitChars', async () => {
      render(<TagsInput {...defaultProps} name="test" splitChars={[',', ' ']} />);
      await autofill('a@example.com b@example.com');
      expect(document.querySelector('input[name="test"]')).toHaveValue(
        'a@example.com,b@example.com'
      );
    });

    it('does not add a duplicate or exceed maxTags', async () => {
      render(
        <TagsInput {...defaultProps} name="test" defaultValue={['user@example.com']} maxTags={1} />
      );
      await autofill('other@example.com');
      expect(document.querySelector('input[name="test"]')).toHaveValue('user@example.com');
    });

    it('does not add a tag when spellcheck replaces a word in the typed text', async () => {
      render(<TagsInput {...defaultProps} name="test" />);
      await userEvent.type(screen.getByRole('combobox'), 'New Yrok');
      await autofill('New York', 'insertReplacementText');
      expect(screen.getByRole('combobox')).toHaveValue('New York');
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
    });

    it('does not add a tag from a regular typing input event', async () => {
      render(<TagsInput {...defaultProps} name="test" />);
      await autofill('user@example.com', 'insertText');
      expect(screen.getByRole('combobox')).toHaveValue('user@example.com');
      expect(document.querySelector('input[name="test"]')).toHaveValue('');
    });
  });

  it('passes scrollBehavior to scrollIntoView when options are navigated with keyboard', async () => {
    const spy = jest.spyOn(window.HTMLElement.prototype, 'scrollIntoView');
    render(<TagsInput {...defaultProps} scrollBehavior="smooth" />);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}');
    expect(spy).toHaveBeenLastCalledWith({ block: 'nearest', behavior: 'smooth' });
    spy.mockRestore();
  });

  it('collapses values that exceed maxDisplayedValues into an overflow pill', () => {
    const { container } = render(
      <TagsInput
        {...defaultProps}
        defaultValue={['test-1', 'test-2', 'test-3']}
        maxDisplayedValues={1}
      />
    );

    const pills = container.querySelectorAll('.mantine-TagsInput-pill');
    expect(pills).toHaveLength(2);
    expect(pills[0]).toHaveTextContent('test-1');
    expect(pills[1]).toHaveTextContent('+2 more');
    expect(pills[1].querySelector('button')).toBeNull();
  });

  it('keeps pills on one line with wrapPills={false}', () => {
    const { container } = render(
      <TagsInput
        {...defaultProps}
        defaultValue={['test-1', 'test-2', 'test-3']}
        maxDisplayedValues={1}
        wrapPills={false}
      />
    );

    expect(container.querySelector('.mantine-TagsInput-pillsList')).toHaveAttribute('data-no-wrap');
    const pills = container.querySelectorAll('.mantine-TagsInput-pill');
    expect(pills[0]).not.toHaveAttribute('data-overflow');
    expect(pills[1]).toHaveAttribute('data-overflow');
  });

  it('wraps pills by default', () => {
    const { container } = render(
      <TagsInput {...defaultProps} defaultValue={['test-1', 'test-2']} />
    );
    expect(container.querySelector('.mantine-TagsInput-pillsList')).not.toHaveAttribute(
      'data-no-wrap'
    );
  });

  it('does not render overflow pill when values fit into maxDisplayedValues', () => {
    const { container } = render(
      <TagsInput {...defaultProps} defaultValue={['test-1', 'test-2']} maxDisplayedValues={2} />
    );

    expect(container.querySelectorAll('.mantine-TagsInput-pill')).toHaveLength(2);
    expect(screen.queryByText(/more/)).not.toBeInTheDocument();
  });

  it('supports maxDisplayedValuesContent and does not call renderPill for hidden values', () => {
    const renderPill = jest.fn(({ value }) => <span>{value}</span>);
    const maxDisplayedValuesContent = jest.fn((overflow: number) => `and ${overflow} others`);
    render(
      <TagsInput
        {...defaultProps}
        defaultValue={['test-1', 'test-2', 'test-3']}
        maxDisplayedValues={1}
        maxDisplayedValuesContent={maxDisplayedValuesContent}
        renderPill={renderPill}
      />
    );

    expect(screen.getByText('and 2 others')).toBeInTheDocument();
    expect(maxDisplayedValuesContent).toHaveBeenCalledWith(2);
    expect(renderPill).toHaveBeenCalledWith(expect.objectContaining({ value: 'test-1' }));
    expect(renderPill).not.toHaveBeenCalledWith(expect.objectContaining({ value: 'test-2' }));
  });

  it('keeps collapsed values in place when visible pills are reordered', async () => {
    const spy = jest.fn();
    const { container } = render(
      <TagsInput
        {...defaultProps}
        defaultValue={['test-1', 'test-2', 'test-3']}
        maxDisplayedValues={2}
        withPillsReorder
        onChange={spy}
      />
    );

    const getPill = (index: number) =>
      container.querySelector<HTMLElement>(`[data-mantine-pill-index="${index}"]`)!;

    getPill(1).focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(spy).not.toHaveBeenCalled();

    getPill(0).focus();
    await userEvent.keyboard('{Alt>}{ArrowRight}{/Alt}');
    expect(spy).toHaveBeenLastCalledWith(['test-2', 'test-1', 'test-3']);
    expect(getPill(1)).toHaveFocus();
  });

  it('sets aria-autocomplete="list" when suggestions are configured', () => {
    render(<TagsInput aria-label="Tags" data={['React']} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-autocomplete', 'list');
  });

  it('does not offer a list of choices when entering tags without suggestions', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<TagsInput label="Trees" autoComplete="on" onChange={onChange} />);
    const input = screen.getByRole('textbox', { name: 'Trees' });
    await user.tab();
    await user.keyboard('oak{Enter}ash,elm');
    expect(input).toHaveFocus();
    expect(input).toHaveValue('elm');
    expect(input).toHaveAttribute('autocomplete', 'on');
    expect(input).toHaveAttribute('data-expanded');
    expect(input).toHaveAttribute('data-mantine-stop-propagation');
    expect(input).not.toHaveAttribute('aria-haspopup');
    expect(input).not.toHaveAttribute('aria-autocomplete');
    expect(input).not.toHaveAttribute('aria-expanded');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');
    await user.tab();
    expect(onChange).toHaveBeenLastCalledWith(['oak', 'ash', 'elm']);
    expect(input).not.toHaveAttribute('data-expanded');
  });

  it('updates the focused field in place when switching suggestion sources', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<TagsInput label="Trees" />);
    const input = screen.getByRole('textbox');
    await user.tab();
    await user.keyboard('oak');
    const sources: TagsInputProps[] = [
      { data: ['oak'] },
      { data: [] },
      { loading: true },
      { filter: () => [{ value: 'oak', label: 'Oak' }] },
    ];
    for (const props of sources) {
      rerender(<TagsInput label="Trees" {...props} />);
      expect(screen.getByRole('combobox')).toBe(input);
      expect(input).toHaveAttribute('aria-autocomplete', 'list');
      rerender(<TagsInput label="Trees" />);
      expect(screen.getByRole('textbox')).toBe(input);
      expect(input).not.toHaveAttribute('aria-controls');
      expect(input).toHaveFocus();
      expect(input).toHaveValue('oak');
    }
  });

  it('preserves an authored relationship and supports an explicit combobox role', () => {
    const { rerender } = render(
      <>
        <TagsInput label="Trees" aria-controls="preview" />
        <div id="preview">Preview</div>
      </>
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-controls', 'preview');
    rerender(<TagsInput label="Trees" role="combobox" />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
    rerender(<TagsInput label="Trees" attributes={{ inputField: { role: 'combobox' } }} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
    rerender(<TagsInput label="Trees" aria-expanded={false} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
    rerender(
      <>
        <TagsInput
          label="Trees"
          attributes={{
            inputField: {
              role: 'combobox',
              'aria-expanded': true,
              'aria-controls': 'species',
              'aria-autocomplete': 'both',
            },
          }}
        />
        <div role="listbox" id="species" aria-label="Species" />
      </>
    );
    const field = screen.getByRole('combobox');
    expect(field).toHaveAttribute('aria-expanded', 'true');
    expect(field).toHaveAttribute('aria-controls', 'species');
    expect(field).toHaveAttribute('aria-autocomplete', 'both');
  });

  it('calls onChange when tags are added and removed', async () => {
    const spy = jest.fn();
    render(<TagsInput aria-label="Tags" onChange={spy} />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'React{Enter}');
    expect(spy).toHaveBeenLastCalledWith(['React']);

    await userEvent.type(input, 'Vue{Enter}');
    expect(spy).toHaveBeenLastCalledWith(['React', 'Vue']);

    await userEvent.keyboard('{Backspace}');
    expect(spy).toHaveBeenLastCalledWith(['React']);
  });

  it('limits pasted tags to maxTags and calls onMaxTags for the rest', async () => {
    const onChange = jest.fn();
    const onMaxTags = jest.fn();
    render(
      <TagsInput
        aria-label="Tags"
        defaultValue={['React']}
        maxTags={2}
        onChange={onChange}
        onMaxTags={onMaxTags}
      />
    );

    await userEvent.click(screen.getByRole('textbox'));
    await userEvent.paste('Angular,Vue,Svelte');

    expect(onChange).toHaveBeenLastCalledWith(['React', 'Angular']);
    expect(onMaxTags).toHaveBeenCalledTimes(2);
    expect(onMaxTags).toHaveBeenCalledWith('Vue');
    expect(onMaxTags).toHaveBeenCalledWith('Svelte');
  });

  it('rejects duplicates and respects maxTags when accepting value on blur', async () => {
    const onChange = jest.fn();
    const onDuplicate = jest.fn();
    const onMaxTags = jest.fn();
    const { rerender } = render(
      <TagsInput
        aria-label="Tags"
        defaultValue={['React']}
        onChange={onChange}
        onDuplicate={onDuplicate}
      />
    );
    const input = screen.getByRole('textbox');

    await userEvent.type(input, 'react');
    await userEvent.tab();
    expect(onDuplicate).toHaveBeenCalledWith('react');
    expect(onChange).not.toHaveBeenCalled();

    rerender(
      <TagsInput
        aria-label="Tags"
        defaultValue={['React']}
        maxTags={1}
        onChange={onChange}
        onMaxTags={onMaxTags}
      />
    );
    await userEvent.type(screen.getByRole('textbox'), 'Vue');
    await userEvent.tab();
    expect(onMaxTags).toHaveBeenCalledWith('Vue');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('uses the same external label for the field and suggestions', () => {
    render(
      <>
        <span id="notes">Travel notes</span>
        <TagsInput aria-labelledby="notes" data={['Rome', 'Berlin']} dropdownOpened />
      </>
    );
    expect(screen.getByRole('combobox')).toHaveAccessibleName('Travel notes');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Travel notes');
  });

  it('validates an external required field and submits the accepted tag once', async () => {
    render(
      <>
        <form id="booking" aria-label="Booking" />
        <TagsInput form="booking" name="guest" required />
      </>
    );
    const form = screen.getByRole<HTMLFormElement>('form');
    const input = screen.getByRole<HTMLInputElement>('textbox');
    expect(form).toBeInvalid();

    await userEvent.type(input, 'Ada{Enter}');
    expect(input.form).toBe(form);
    expect(form).toBeValid();
    expect(new FormData(form).getAll('guest')).toEqual(['Ada']);
  });

  it('allows overriding the form of the field and hidden input independently', () => {
    const { container } = render(
      <TagsInput
        form="booking"
        attributes={{ inputField: { form: 'search' } }}
        hiddenInputProps={{ form: 'selection' }}
      />
    );
    expect(screen.getByRole('textbox')).toHaveAttribute('form', 'search');
    expect(container.querySelector('input[type="hidden"]')).toHaveAttribute('form', 'selection');
  });

  it('keeps field guidance from attributes when validation changes', () => {
    const props: TagsInputProps = {
      label: 'Members',
      description: 'Use the directory',
      descriptionProps: { id: 'hint' },
      attributes: { inputField: { 'aria-describedby': 'policy hint' } },
    };
    const { rerender } = render(
      <>
        <span id="policy">Only staff</span>
        <TagsInput {...props} error="Choose a member" />
      </>
    );
    const input = screen.getByRole('textbox');
    expect(input).toHaveAccessibleDescription('Choose a member Use the directory Only staff');

    rerender(
      <>
        <span id="policy">Only staff</span>
        <TagsInput {...props} success="Team updated" value={['Ada']} />
      </>
    );
    expect(input).toHaveAccessibleDescription('Team updated Use the directory Only staff');
  });

  it('exposes loading on the field before suggestions arrive and while refreshing them', () => {
    const { rerender } = render(<TagsInput label="Herbs" loading dropdownOpened />);
    const input = screen.getByRole('combobox');
    expect(input).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    rerender(<TagsInput label="Herbs" data={['Mint']} loading dropdownOpened />);
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-busy', 'true');

    rerender(<TagsInput label="Herbs" data={['Mint', 'Sage']} dropdownOpened />);
    expect(input).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-busy');
    expect(screen.getByRole('option', { name: 'Sage' })).toBeInTheDocument();
  });

  it('names the listbox with the rendered label when aria-labelledby references a missing element', () => {
    render(
      <TagsInput
        label={42}
        aria-labelledby="missing-id"
        data={['test-1', 'test-2']}
        dropdownOpened
      />
    );
    expect(screen.getByRole('combobox')).toHaveAccessibleName('42');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('42');
  });

  it('links listbox to the rendered label with aria-labelledby', () => {
    const { rerender } = render(
      <TagsInput label="Test label" data={['test-1', 'test-2']} dropdownOpened />
    );
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Test label');

    rerender(
      <TagsInput
        label="Test label"
        labelProps={{ id: 'custom-label-id' }}
        data={['test-1', 'test-2']}
        dropdownOpened
      />
    );
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-labelledby', 'custom-label-id');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Test label');
  });

  it('does not reference label in aria-labelledby when label is excluded from inputWrapperOrder', () => {
    render(
      <TagsInput
        label="Test label"
        aria-label="Test aria-label"
        inputWrapperOrder={['input']}
        data={['test-1', 'test-2']}
        dropdownOpened
      />
    );
    expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-labelledby');
    expect(screen.getByRole('listbox')).toHaveAccessibleName('Test aria-label');
  });

  it('passes loaderProps to the Loader component', () => {
    const { container } = render(<TagsInput loading loaderProps={{ className: 'test-loader' }} />);
    expect(container.querySelector('.test-loader')).toBeInTheDocument();
  });
});
