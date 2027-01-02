import { useState } from 'react';
import { act, fireEvent, waitFor, within } from '@testing-library/react';
import { FormMode, useForm, UseFormReturnType } from '@mantine/form';
import {
  inputDefaultProps,
  inputStylesApiSelectors,
  mockMatchMedia,
  render,
  screen,
  tests,
  userEvent,
} from '@mantine-tests/core';
import { Modal } from '../Modal';
import { Popover } from '../Popover';
import { PhoneInput, PhoneInputProps, PhoneInputStylesNames } from './PhoneInput';

const defaultProps: PhoneInputProps = {
  ...inputDefaultProps,
  label: 'Phone',
  defaultCountry: 'us',
};

const testProps: PhoneInputProps = {
  label: 'Phone',
  defaultCountry: 'us',
};

describe('@mantine/core/PhoneInput', () => {
  describe('responsive country picker', () => {
    let media: ReturnType<typeof mockMatchMedia>;
    const pickerProps: PhoneInputProps = {
      ...testProps,
      onlyCountries: ['us', 'gb', 'de'],
      drawerProps: { transitionProps: { duration: 0 } },
    };

    beforeEach(() => {
      media = mockMatchMedia(false, { filter: (query) => query.includes('min-width') });
    });

    afterEach(() => media.restore());

    it.each([true, false])(
      'distinguishes the saved country from the highlighted option (desktop: %s)',
      async (desktop) => {
        media.setMatches(desktop);
        render(<PhoneInput {...pickerProps} preferredCountries={['de']} />);
        await userEvent.click(screen.getByRole('button', { name: 'United States' }));
        const search = screen.getByRole('textbox', { name: 'Search countries' });
        await waitFor(() => expect(search).toHaveFocus());
        expect(screen.getByRole('option', { selected: true })).toHaveAccessibleName(
          /United States/
        );

        await userEvent.keyboard('un{ArrowDown}');
        const highlighted = screen.getByRole('option', { name: /United Kingdom/ });
        expect(search).toHaveAttribute('aria-activedescendant', highlighted.id);
        expect(highlighted).toHaveAttribute('aria-selected', 'false');
        expect(screen.getByRole('option', { selected: true })).toHaveAccessibleName(
          /United States/
        );

        await userEvent.keyboard('{Enter}');
        await waitFor(() => expect(screen.getByLabelText('Phone')).toHaveFocus());
        await userEvent.click(screen.getByRole('button', { name: 'United Kingdom' }));
        expect(screen.getByRole('option', { selected: true })).toHaveAccessibleName(
          /United Kingdom/
        );
        await waitFor(() => expect(screen.getByPlaceholderText('Search countries')).toHaveFocus());
        await userEvent.keyboard('ger');
        const match = screen.getByRole('option', { name: /Germany/ });
        expect(match).toHaveAttribute('aria-selected', 'false');
        expect(match).toHaveAttribute('aria-posinset', '1');
        expect(match).toHaveAttribute('aria-setsize', '1');
        expect(screen.queryByRole('option', { selected: true })).not.toBeInTheDocument();
      }
    );

    it.each([true, false])(
      'reports empty country searches and restores the active option on correction (desktop: %s)',
      async (desktop) => {
        media.setMatches(desktop);
        render(<PhoneInput {...pickerProps} nothingFoundMessage={<span>No matches</span>} />);
        const button = screen.getByRole('button', { name: 'United States' });
        await userEvent.click(button);
        const search = screen.getByRole('textbox', { name: 'Search countries' });
        await waitFor(() => expect(search).toHaveFocus());
        await userEvent.keyboard('un');
        expect(search).toHaveAttribute('aria-activedescendant');
        await userEvent.keyboard('z');
        expect(screen.getByRole('status')).toHaveTextContent('No matches');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        expect(search).toHaveAccessibleDescription('No matches');
        expect(search).not.toHaveAttribute('aria-controls');
        expect(search).not.toHaveAttribute('aria-activedescendant');
        expect(search).toHaveFocus();

        await userEvent.keyboard('{Backspace}');
        const list = screen.getByRole('listbox', { name: 'Select country' });
        const first = within(list).getByRole('option', { name: /United States/ });
        expect(search).toHaveAttribute('aria-controls', list.id);
        expect(search).toHaveAttribute('aria-activedescendant', first.id);
        expect(search).not.toHaveAccessibleDescription('No matches');
        expect(screen.queryByText('No matches')).not.toBeInTheDocument();
        expect(search).toHaveFocus();
        await userEvent.keyboard('{Escape}');
        await waitFor(() => expect(button).toHaveFocus());
      }
    );

    it('opens a full-screen drawer below sm and applies a selection once', async () => {
      const onChange = jest.fn();
      const onCountryChange = jest.fn();
      const onDropdownClose = jest.fn();
      render(
        <PhoneInput
          {...pickerProps}
          defaultValue="+12025551234x56"
          withExtension
          onChange={onChange}
          onCountryChange={onCountryChange}
          onDropdownClose={onDropdownClose}
        />
      );

      expect(media.queries).toEqual(['(min-width: 48em)']);
      const button = screen.getByRole('button', { name: 'United States' });
      expect(button).toHaveAttribute('aria-haspopup', 'dialog');
      await userEvent.click(button);
      const dialog = screen.getByRole('dialog', { name: 'Select country' });
      expect(dialog).toHaveAccessibleDescription('United States +1');
      expect(dialog.closest('[data-full-screen]')).not.toBeNull();
      expect(dialog).toContainElement(
        document.getElementById(button.getAttribute('aria-controls')!)
      );
      await waitFor(() => expect(screen.getByPlaceholderText('Search countries')).toHaveFocus());
      await userEvent.keyboard('kingdom{Enter}');

      expect(onCountryChange).toHaveBeenCalledTimes(1);
      expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'gb' }));
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith('+442025551234x56', expect.anything());
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      await waitFor(() => expect(screen.getByLabelText('Phone')).toHaveFocus());
    });

    it('keeps one filtered list and the highlighted country when resizing in either direction', async () => {
      const onDropdownOpen = jest.fn();
      const onDropdownClose = jest.fn();
      const onChange = jest.fn();
      media.setMatches(true);
      render(
        <PhoneInput
          {...pickerProps}
          onDropdownOpen={onDropdownOpen}
          onDropdownClose={onDropdownClose}
          onChange={onChange}
        />
      );
      await userEvent.click(screen.getByRole('button', { name: 'United States' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      await userEvent.keyboard('united{ArrowDown}');
      const highlighted = screen.getByRole('option', { name: /United Kingdom/ });
      expect(highlighted).toHaveAttribute('data-combobox-selected');

      for (const desktop of [false, true]) {
        act(() => media.setMatches(desktop));
        expect(screen.queryAllByRole('dialog')).toHaveLength(desktop ? 0 : 1);
        expect(screen.getAllByRole('listbox', { hidden: true })).toHaveLength(1);
        expect(await screen.findAllByRole('option')).toHaveLength(2);
        const search = screen.getByPlaceholderText('Search countries');
        expect(search).toHaveValue('united');
        await waitFor(() => expect(search).toHaveFocus());
        expect(search).toHaveAttribute(
          'aria-activedescendant',
          screen.getByRole('option', { name: /United Kingdom/ }).id
        );
      }

      expect(onDropdownOpen).toHaveBeenCalledTimes(1);
      expect(onDropdownClose).not.toHaveBeenCalled();
      expect(onChange).not.toHaveBeenCalled();
      await userEvent.keyboard('{Enter}');
      expect(onChange).toHaveBeenCalledWith('+44', expect.anything());
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
    });

    it('supports fixed presentation and numeric breakpoints', () => {
      const { rerender } = render(
        <PhoneInput {...pickerProps} dropdownOpened dropdownType="popover" />
      );
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.getByRole('listbox')).toBeInTheDocument();
      act(() => media.setMatches(true));
      rerender(<PhoneInput {...pickerProps} dropdownOpened dropdownType="drawer" />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      rerender(
        <PhoneInput
          {...pickerProps}
          dropdownOpened
          dropdownType={{ base: 'drawer', 600: 'popover' }}
        />
      );
      expect(media.queries).toEqual(['(min-width: 37.5em)']);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      act(() => media.setMatches(false));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('preserves the country, number and extension and restores focus on dismissal', async () => {
      const onChange = jest.fn();
      const onCountryChange = jest.fn();
      const onDropdownClose = jest.fn();
      render(
        <PhoneInput
          {...pickerProps}
          withExtension
          defaultValue="+12025551234x56"
          selectCountryLabel="Land auswählen"
          searchPlaceholder="Suchen"
          getCountryLabel={(country) => (country.iso2 === 'de' ? 'Deutschland' : country.name)}
          renderCountryOption={(country) => <span>{country.iso2}</span>}
          nothingFoundMessage="Keine Ergebnisse"
          onChange={onChange}
          onCountryChange={onCountryChange}
          onDropdownClose={onDropdownClose}
        />
      );
      const button = screen.getByRole('button', { name: 'United States' });
      await userEvent.click(button);
      expect(screen.getByRole('dialog', { name: 'Land auswählen' })).toBeInTheDocument();
      await userEvent.type(screen.getByPlaceholderText('Suchen'), 'deutsch');
      expect(screen.getByRole('option')).toHaveTextContent('de');
      await userEvent.keyboard('zz');
      expect(screen.getByText('Keine Ergebnisse')).toBeInTheDocument();
      await userEvent.keyboard('{Escape}');
      await waitFor(() => expect(button).toHaveFocus());
      await userEvent.click(button);
      expect(screen.getByPlaceholderText('Suchen')).toHaveValue('');
      await userEvent.click(screen.getByRole('button', { name: 'Close' }));
      await waitFor(() => expect(button).toHaveFocus());
      expect(onDropdownClose).toHaveBeenCalledTimes(2);
      expect(onChange).not.toHaveBeenCalled();
      expect(onCountryChange).not.toHaveBeenCalled();
      expect(screen.getByLabelText('Phone')).toHaveValue('+1 (202) 555-1234 x56');
      expect(button).toHaveAccessibleName('United States');
    });

    it('returns focus to the country button on Escape after switching to the popover', async () => {
      render(<PhoneInput {...pickerProps} />);
      const button = screen.getByRole('button', { name: 'United States' });
      await userEvent.click(button);
      act(() => media.setMatches(true));
      await waitFor(() => expect(screen.getByPlaceholderText('Search countries')).toHaveFocus());
      await userEvent.keyboard('{Escape}');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(button).toHaveFocus();
    });

    it.each([true, false])(
      'keeps a parent modal open on Escape with searchable=%s',
      async (searchable) => {
        const onClose = jest.fn();
        render(
          <Modal opened onClose={onClose} title="Contact">
            <PhoneInput {...pickerProps} searchable={searchable} />
          </Modal>
        );
        const button = screen.getByRole('button', { name: 'United States' });
        await userEvent.click(button);
        const field = searchable
          ? screen.getByPlaceholderText('Search countries')
          : screen.getByRole('listbox');
        await waitFor(() => expect(field).toHaveFocus());
        await userEvent.keyboard('{Escape}');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
        expect(onClose).not.toHaveBeenCalled();
        expect(button).toHaveFocus();
      }
    );

    it('keeps a parent popover open while touching a portaled drawer option', async () => {
      const onDismiss = jest.fn();
      render(
        <Popover
          defaultOpened
          hideDetached={false}
          onDismiss={onDismiss}
          transitionProps={{ duration: 0 }}
        >
          <Popover.Target>
            <button type="button">Contact</button>
          </Popover.Target>
          <Popover.Dropdown data-testid="parent">
            <PhoneInput {...pickerProps} />
          </Popover.Dropdown>
        </Popover>,
        undefined,
        { env: 'default' }
      );
      await userEvent.click(screen.getByRole('button', { name: 'United States' }));
      const option = screen.getByRole('option', { name: /Germany/ });
      expect(screen.getByTestId('parent')).not.toContainElement(option);
      const touches = [{ clientX: 25, clientY: 120 }];
      fireEvent.touchStart(option, { touches, changedTouches: touches });
      await userEvent.click(option);
      expect(onDismiss).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Germany' })).toBeInTheDocument();
    });

    it('ignores clicks on options while the drawer is exiting', async () => {
      const onCountryChange = jest.fn();
      render(
        <PhoneInput
          {...pickerProps}
          drawerProps={{ transitionProps: { duration: 0, exitDuration: 250 } }}
          onCountryChange={onCountryChange}
        />,
        undefined,
        { env: 'default' }
      );
      await userEvent.click(screen.getByRole('button', { name: 'United States' }));
      fireEvent.click(screen.getByRole('option', { name: /United Kingdom/ }));
      fireEvent.click(screen.getByRole('option', { name: /Germany/ }));
      expect(onCountryChange).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('button', { name: 'United Kingdom' })).toBeInTheDocument();
    });

    it('respects drawer Escape settings while the search input has focus', async () => {
      const onClose = jest.fn();
      const drawerProps = { ...pickerProps.drawerProps, closeOnEscape: false, onClose };
      render(<PhoneInput {...pickerProps} drawerProps={drawerProps} />);
      await userEvent.click(screen.getByRole('button', { name: 'United States' }));
      await waitFor(() => expect(screen.getByPlaceholderText('Search countries')).toHaveFocus());
      await userEvent.keyboard('{Escape}');
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
      await userEvent.click(screen.getByRole('button', { name: 'Close' }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    describe.each(['popover', 'drawer'] as const)('%s country updates', (dropdownType) => {
      it.each([
        { searchable: false, virtual: false },
        { searchable: false, virtual: true },
        { searchable: true, virtual: false },
        { searchable: true, virtual: true },
      ])(
        'tracks moved and removed countries (searchable=$searchable, virtual=$virtual)',
        async ({ searchable, virtual }) => {
          const onCountryChange = jest.fn();
          const props: PhoneInputProps = {
            ...pickerProps,
            dropdownType,
            searchable,
            onlyCountries: ['us', 'ca', 'gb', 'de'],
            preferredCountries: ['de'],
            defaultValue: '+12025550123x07',
            withExtension: true,
            onCountryChange,
            virtualizer: virtual
              ? ({ selectedRowIndex, renderRow }) => renderRow(Math.max(0, selectedRowIndex))
              : undefined,
          };
          const { rerender } = render(<PhoneInput {...props} />);
          const input = screen.getByLabelText('Phone');
          await userEvent.click(screen.getByRole('button', { name: 'United States' }));
          const owner = searchable
            ? screen.getByPlaceholderText('Search countries')
            : dropdownType === 'drawer'
              ? screen.getByRole('listbox')
              : input;
          await waitFor(() => expect(owner).toHaveFocus());
          await userEvent.keyboard('{ArrowUp}');
          const getUnitedKingdom = () =>
            screen.getByRole('option', { name: /United Kingdom/, selected: false });
          expect(owner).toHaveAttribute('aria-activedescendant', getUnitedKingdom().id);

          rerender(<PhoneInput {...props} excludeCountries={['de']} />);
          const moved = getUnitedKingdom();
          expect(owner).toHaveFocus();
          expect(owner).toHaveAttribute('aria-activedescendant', moved.id);
          const options = screen.getAllByRole('option');
          const position = virtual
            ? Number(moved.getAttribute('aria-posinset'))
            : options.indexOf(moved) + 1;
          const size = virtual ? Number(moved.getAttribute('aria-setsize')) : options.length;
          expect(position).toBe(3);
          expect(size).toBe(3);
          expect(input.getAttribute('aria-activedescendant')).toBe(
            owner === input ? moved.id : null
          );

          rerender(<PhoneInput {...props} excludeCountries={['de', 'gb']} />);
          await waitFor(() => expect(owner).not.toHaveAttribute('aria-activedescendant'));
          expect(owner).toHaveFocus();
          expect(screen.getByRole('option', { selected: true })).toHaveAccessibleName(
            /United States/
          );
          expect(onCountryChange).not.toHaveBeenCalled();

          await userEvent.keyboard('{ArrowUp}');
          const canada = screen.getByRole('option', { name: /Canada/, selected: false });
          expect(owner).toHaveAttribute('aria-activedescendant', canada.id);
          await userEvent.keyboard('{Enter}');
          await waitFor(() => expect(input).toHaveFocus());
          expect(input).toHaveValue('+1 (202) 555-0123 x07');
          expect(screen.getByRole('button', { name: 'Canada' })).toHaveAttribute(
            'aria-expanded',
            'false'
          );
        }
      );
    });

    it('keeps keyboard navigation available from the phone in a searchable popover', async () => {
      render(<PhoneInput {...pickerProps} dropdownType="popover" />);
      const input = screen.getByLabelText('Phone');
      await userEvent.click(screen.getByRole('button', { name: 'United States' }));
      const search = screen.getByPlaceholderText('Search countries');
      await waitFor(() => expect(search).toHaveFocus());
      await userEvent.click(input);
      await userEvent.keyboard('{ArrowDown}');
      const first = screen.getByRole('option', { name: /United States/ });
      expect(input).toHaveAttribute('aria-activedescendant', first.id);

      await userEvent.click(search);
      await userEvent.keyboard('{ArrowDown}');
      const second = screen.getByRole('option', { name: /United Kingdom/ });
      expect(search).toHaveAttribute('aria-activedescendant', second.id);
      expect(input).not.toHaveAttribute('aria-activedescendant');
    });

    it.each(['No countries', undefined])(
      'keeps keyboard navigation when an initially empty drawer fills (message: %s)',
      async (nothingFoundMessage) => {
        const props: PhoneInputProps = {
          ...pickerProps,
          dropdownType: 'drawer',
          searchable: false,
          nothingFoundMessage,
        };
        const { rerender } = render(
          <PhoneInput {...props} excludeCountries={props.onlyCountries} />
        );
        await userEvent.click(screen.getByRole('button', { name: 'Select country' }));
        await waitFor(() => expect(screen.getByRole('status')).toHaveFocus());
        rerender(<PhoneInput {...props} />);
        const list = screen.getByRole('listbox');
        expect(list).toHaveFocus();
        await userEvent.keyboard('{ArrowDown}');
        expect(list).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id);
      }
    );

    it('keeps focus in a non-searchable drawer when all countries disappear and return', async () => {
      const field = (empty: boolean) => (
        <PhoneInput
          {...pickerProps}
          dropdownType="drawer"
          searchable={false}
          nothingFoundMessage="No countries"
          excludeCountries={empty ? pickerProps.onlyCountries : undefined}
        />
      );
      const { rerender } = render(field(false));
      await userEvent.click(screen.getByRole('button', { name: 'United States' }));
      const dialog = screen.getByRole('dialog');
      await waitFor(() => expect(screen.getByRole('listbox')).toHaveFocus());
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('listbox')).toHaveAttribute('aria-activedescendant');

      rerender(field(true));
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(screen.getByRole('status')).toHaveTextContent('No countries');
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
      rerender(field(false));
      const list = screen.getByRole('listbox');
      expect(list).toHaveFocus();
      expect(list).not.toHaveAttribute('aria-activedescendant');
      await userEvent.keyboard('{ArrowDown}');
      expect(list).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id);

      await userEvent.tab({ shift: true });
      const close = screen.getByRole('button', { name: 'Close' });
      expect(close).toHaveFocus();
      rerender(field(true));
      rerender(field(false));
      expect(close).toHaveFocus();
    });

    it('navigates a virtualized list without search in the drawer', async () => {
      render(
        <PhoneInput
          {...pickerProps}
          searchable={false}
          preferredCountries={['de']}
          virtualizer={({ renderRow }) => renderRow(0)}
        />
      );
      await userEvent.click(screen.getByRole('button', { name: 'United States' }));
      expect(screen.queryByPlaceholderText('Search countries')).not.toBeInTheDocument();
      const list = screen.getByRole('listbox');
      await waitFor(() => expect(list).toHaveFocus());
      await userEvent.keyboard('{ArrowDown}');
      expect(list).toHaveAttribute('aria-activedescendant', screen.getByRole('option').id);
      await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
      expect(screen.getByRole('button', { name: 'United Kingdom' })).toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('keeps the empty drawer keyboard accessible without a custom message', async () => {
      const props = { ...pickerProps, searchable: false, nothingFoundMessage: undefined };
      const { rerender } = render(<PhoneInput {...props} />);
      const trigger = screen.getByRole('button', { name: 'United States' });
      await userEvent.click(trigger);
      await waitFor(() => expect(screen.getByRole('listbox')).toHaveFocus());
      rerender(<PhoneInput {...props} excludeCountries={props.onlyCountries} />);
      expect(screen.getByRole('status', { name: 'Select country' })).toHaveFocus();
      await userEvent.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      await waitFor(() => expect(trigger).toHaveFocus());
    });

    it('waits for the controlled opened state to change', async () => {
      const onDropdownOpen = jest.fn();
      const onDropdownClose = jest.fn();
      const props = { ...pickerProps, onDropdownOpen, onDropdownClose };
      const { rerender } = render(<PhoneInput {...props} dropdownOpened={false} />);
      await userEvent.click(screen.getByRole('button', { name: 'United States' }));
      expect(onDropdownOpen).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      rerender(<PhoneInput {...props} dropdownOpened />);
      await userEvent.type(screen.getByPlaceholderText('Search countries'), 'ger');
      await userEvent.keyboard('{Escape}');
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      rerender(<PhoneInput {...props} dropdownOpened={false} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
    });

    it('waits for a controlled close before moving focus after selection', async () => {
      const { rerender } = render(<PhoneInput {...pickerProps} dropdownOpened />);
      const search = screen.getByPlaceholderText('Search countries');
      await waitFor(() => expect(search).toHaveFocus());
      await userEvent.click(screen.getByRole('option', { name: /Germany/ }));
      await act(async () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
      expect(search).toHaveFocus();
      rerender(<PhoneInput {...pickerProps} dropdownOpened={false} />);
      await waitFor(() => expect(screen.getByLabelText('Phone')).toHaveFocus());
    });

    it.each(['disabled', 'readOnly'])('does not open a drawer when %s', (prop) => {
      render(<PhoneInput {...pickerProps} dropdownOpened {...{ [prop]: true }} />);
      expect(screen.getByRole('button', { name: 'United States' })).toBeDisabled();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });

    it('closes the picker when disabled and keeps it closed when enabled again', async () => {
      const { rerender } = render(<PhoneInput {...pickerProps} />);
      await userEvent.click(screen.getByRole('button', { name: 'United States' }));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      rerender(<PhoneInput {...pickerProps} disabled />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      rerender(<PhoneInput {...pickerProps} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('clears a formatted dial code with consecutive Backspace presses', async () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="by" defaultValue="+3755" onChange={onChange} />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await userEvent.click(input);
    input.setSelectionRange(input.value.length, input.value.length);

    for (let index = 0; index < 5; index++) {
      await userEvent.keyboard('{Backspace}');
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 30));
      });
    }

    expect(input.value).toBe('');
    expect(onChange).toHaveBeenLastCalledWith('', expect.anything());
  });

  it.each([0, 4, 5])('deletes the next digit at caret position %s', async (position) => {
    render(<PhoneInput defaultCountry="by" defaultValue="+3755" />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await userEvent.click(input);
    input.setSelectionRange(position, position);

    await userEvent.keyboard('{Delete}');
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    expect(input.value).toBe(position === 0 ? '+7 (55' : '+375 ');
    expect(input.selectionStart).toBe(position === 0 ? 1 : 4);
  });

  it('keeps the caret after + when deleting consecutive dial code digits', async () => {
    render(<PhoneInput defaultCountry="by" defaultValue="+375" />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await userEvent.click(input);
    input.setSelectionRange(1, 1);

    for (const expected of ['+7 (5', '+5']) {
      await userEvent.keyboard('{Delete}');
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 30));
      });
      expect(input.value).toBe(expected);
      expect(input.selectionStart).toBe(1);
    }
  });

  it('respects deletion prevented by onKeyDown', async () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="by"
        defaultValue="+3755"
        onChange={onChange}
        onKeyDown={(event) => event.preventDefault()}
      />
    );
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await userEvent.click(input);
    input.setSelectionRange(4, 4);
    await userEvent.keyboard('{Delete}');
    expect(input.value).toBe('+375 (5');
    expect(input.selectionStart).toBe(4);
    expect(input.selectionEnd).toBe(4);
    expect(onChange).not.toHaveBeenCalled();
  });

  tests.axe([
    <PhoneInput aria-label="test-phone" key="1" />,
    <PhoneInput label="Phone number" key="2" />,
    <PhoneInput label="Phone number" error key="3" />,
    <PhoneInput label="Phone number" error="test-error" id="test" key="4" />,
    <PhoneInput label="Phone number" description="Enter your phone" key="5" />,
  ]);

  tests.itSupportsSystemProps<PhoneInputProps, PhoneInputStylesNames>({
    component: PhoneInput,
    props: defaultProps,
    displayName: '@mantine/core/PhoneInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<PhoneInputProps>({
    component: PhoneInput,
    props: defaultProps,
    selector: 'input',
  });

  it('renders input with type="tel"', () => {
    render(<PhoneInput {...testProps} />);
    expect(screen.getByRole('textbox')).toHaveAttribute('type', 'tel');
  });

  it('renders with default country in button', () => {
    render(<PhoneInput {...testProps} defaultCountry="us" />);
    expect(screen.getByRole('button', { name: /United States/ })).toHaveTextContent('US');
  });

  it('renders with specified default country in button', () => {
    render(<PhoneInput {...testProps} defaultCountry="gb" />);
    expect(screen.getByRole('button', { name: /United Kingdom/ })).toHaveTextContent('GB');
  });

  it('works as uncontrolled with defaultValue', () => {
    render(<PhoneInput {...testProps} defaultValue="+12025551234" />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toContain('202');
    expect(input.value).toContain('555');
  });

  it('calls onChange with raw and formatted values', async () => {
    const onChange = jest.fn();
    render(<PhoneInput {...testProps} onChange={onChange} />);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, '2025551234');
    expect(onChange).toHaveBeenLastCalledWith('+12025551234', {
      formattedValue: '+1 (202) 555-1234',
      country: expect.objectContaining({ iso2: 'us', dialCode: '1' }),
    });
  });

  it('normalizes pasted national numbers with trunk prefixes', () => {
    const onChange = jest.fn();
    const { rerender } = render(<PhoneInput defaultCountry="ru" onChange={onChange} />);
    const input = screen.getByRole('textbox') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '8 (999) 123-45-67' } });
    expect(onChange).toHaveBeenLastCalledWith(
      '+79991234567',
      expect.objectContaining({ formattedValue: '+7 (999) 123-45-67' })
    );

    rerender(<PhoneInput defaultCountry="gb" onChange={onChange} key="gb" />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '020 7946 0958' } });
    expect(onChange).toHaveBeenLastCalledWith(
      '+442079460958',
      expect.objectContaining({ formattedValue: '+44 2079 460958' })
    );
  });

  it('normalizes a zero-prefix number while typing', async () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="gb" onChange={onChange} />);

    await userEvent.type(screen.getByRole('textbox'), '02079460958');

    expect(onChange).toHaveBeenLastCalledWith('+442079460958', expect.anything());
  });

  it('preserves leading national digits on subsequent edits in national mode', () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="ru"
        international={false}
        defaultValue="+78001234567"
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '(800) 123-45-68' } });

    expect(onChange).toHaveBeenLastCalledWith('+78001234568', expect.anything());
  });

  it('preserves an international Russian number with a leading 8 on subsequent edits', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" onChange={onChange} />);
    const input = screen.getByRole('textbox') as HTMLInputElement;

    fireEvent.change(input, { target: { value: '+78121234567' } });
    expect(onChange).toHaveBeenLastCalledWith('+78121234567', expect.anything());

    fireEvent.change(input, { target: { value: '+7 (812) 123-45-68' } });
    expect(onChange).toHaveBeenLastCalledWith('+78121234568', expect.anything());
  });

  it('preserves a legitimate leading 8 while typing an international number', async () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" onChange={onChange} />);

    await userEvent.type(screen.getByRole('textbox'), '8121234567');

    expect(onChange).toHaveBeenLastCalledWith('+78121234567', expect.anything());
  });

  it('does not remove a valid leading 8 when another digit is added to a complete number', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" defaultValue="+78121234567" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '+7 (812) 123-45-678' },
    });

    expect(onChange).toHaveBeenLastCalledWith('+78121234567', expect.anything());
  });

  it('preserves a valid leading 8 when a digit is inserted into a complete number', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" defaultValue="+78121234567" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '+7 (812) 9123-45-67' },
    });

    expect(onChange).toHaveBeenLastCalledWith('+78129123456', expect.anything());
  });

  it('preserves a valid leading 8 when multiple digits are inserted into a complete number', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" defaultValue="+78121234567" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: '+7 (812) 99123-45-67' },
    });

    expect(onChange).toHaveBeenLastCalledWith('+78129912345', expect.anything());
  });

  it('preserves a typed Russian area code starting with 8 when the mask is full', async () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" defaultValue="" onChange={onChange} />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, '+78431234567');
    await userEvent.type(input, '8');

    expect(onChange).toHaveBeenLastCalledWith('+78431234567', expect.anything());
  });

  it('does not strip a legitimate Russian 879 area code when the mask is full', async () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" defaultValue="" onChange={onChange} />);
    const input = screen.getByRole('textbox');

    await userEvent.type(input, '+78793123456');
    await userEvent.type(input, '7');

    expect(onChange).toHaveBeenLastCalledWith('+78793123456', expect.anything());
  });

  it('normalizes a national number pasted after the displayed dial code', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+7 89991234567' } });

    expect(onChange).toHaveBeenLastCalledWith('+79991234567', expect.anything());
  });

  it.each([true, false])(
    'normalizes a national number pasted over an existing value (international=%s)',
    (international) => {
      const onChange = jest.fn();
      render(
        <PhoneInput
          defaultCountry="ru"
          defaultValue="+79991234567"
          international={international}
          onChange={onChange}
        />
      );

      fireEvent.change(screen.getByRole('textbox'), { target: { value: '89991234567' } });

      expect(onChange).toHaveBeenLastCalledWith('+79991234567', expect.anything());
    }
  );

  it('detects an explicit foreign dial code when its first digit matches the national prefix', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" withCountryAutoDetect onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+8613812345678' } });

    expect(onChange).toHaveBeenLastCalledWith(
      '+8613812345678',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'cn' }) })
    );
    expect(screen.getByRole('button', { name: /China/ })).toBeInTheDocument();
  });

  it('still normalizes a Russian trunk prefix with country auto-detection enabled', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" withCountryAutoDetect onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '89991234567' } });

    expect(onChange).toHaveBeenLastCalledWith(
      '+79991234567',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'ru' }) })
    );
  });

  it('uses the default country detection when resolveCountry returns undefined', () => {
    render(
      <PhoneInput
        defaultValue="+79991234567"
        resolveCountry={() => undefined}
        onlyCountries={['ru', 'kz']}
      />
    );

    expect(screen.getByRole('button', { name: /Russia/ })).toBeInTheDocument();
  });

  it('uses resolveCountry to choose among countries sharing a dial code', () => {
    const resolveCountry = jest.fn(() => 'kz');
    render(
      <PhoneInput
        defaultValue="+79991234567"
        resolveCountry={resolveCountry}
        onlyCountries={['ru', 'kz']}
      />
    );

    expect(screen.getByRole('button', { name: /Kazakhstan/ })).toBeInTheDocument();
    expect(resolveCountry).toHaveBeenCalledWith(
      '+79991234567',
      expect.arrayContaining([
        expect.objectContaining({ iso2: 'ru' }),
        expect.objectContaining({ iso2: 'kz' }),
      ])
    );
  });

  it('ignores a resolved country that is not among the detected dial-code candidates', () => {
    render(
      <PhoneInput
        defaultValue="+79991234567"
        resolveCountry={() => 'gb'}
        onlyCountries={['ru', 'kz', 'gb']}
      />
    );

    expect(screen.getByRole('button', { name: /Russia/ })).toBeInTheDocument();
  });

  it('re-resolves a controlled value when its shared-dial-code preference changes', () => {
    const onCountryChange = jest.fn();
    const { rerender } = render(
      <PhoneInput
        value="+77011234567"
        onChange={jest.fn()}
        resolveCountry={() => 'ru'}
        onCountryChange={onCountryChange}
      />
    );

    rerender(
      <PhoneInput
        value="+77011234567"
        onChange={jest.fn()}
        resolveCountry={() => 'kz'}
        onCountryChange={onCountryChange}
      />
    );

    expect(screen.getByRole('button', { name: /Kazakhstan/ })).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'kz' }));
  });

  it('restores default country detection when a resolver stops overriding', () => {
    const onCountryChange = jest.fn();
    const { rerender } = render(
      <PhoneInput
        value="+79991234567"
        onChange={jest.fn()}
        resolveCountry={() => 'kz'}
        onCountryChange={onCountryChange}
      />
    );
    expect(screen.getByRole('button', { name: /Kazakhstan/ })).toBeInTheDocument();

    rerender(
      <PhoneInput
        value="+79991234567"
        onChange={jest.fn()}
        resolveCountry={() => undefined}
        onCountryChange={onCountryChange}
      />
    );

    expect(screen.getByRole('button', { name: /Russia/ })).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'ru' }));
  });

  it('restores default detection after a resolver keeps the current country', () => {
    const onCountryChange = jest.fn();
    const { rerender } = render(
      <PhoneInput value="+77172123456" onChange={jest.fn()} onCountryChange={onCountryChange} />
    );
    expect(screen.getByRole('button', { name: /Kazakhstan/ })).toBeInTheDocument();

    rerender(
      <PhoneInput
        value="+79991234567"
        onChange={jest.fn()}
        resolveCountry={() => 'kz'}
        onCountryChange={onCountryChange}
      />
    );
    expect(screen.getByRole('button', { name: /Kazakhstan/ })).toBeInTheDocument();

    rerender(
      <PhoneInput
        value="+79991234567"
        onChange={jest.fn()}
        resolveCountry={() => undefined}
        onCountryChange={onCountryChange}
      />
    );

    expect(screen.getByRole('button', { name: /Russia/ })).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'ru' }));
  });

  it('re-resolves an echoed controlled value when the country resolver changes', () => {
    const onCountryChange = jest.fn();
    const resolveRussia = () => 'ru';
    const resolveKazakhstan = () => 'kz';

    function Controlled({ resolveCountry }: { resolveCountry: PhoneInputProps['resolveCountry'] }) {
      const [value, setValue] = useState('+7');
      return (
        <PhoneInput
          value={value}
          onChange={setValue}
          resolveCountry={resolveCountry}
          onCountryChange={onCountryChange}
        />
      );
    }

    const { rerender } = render(<Controlled resolveCountry={resolveRussia} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+77011234567' } });
    expect(screen.getByRole('button', { name: /Russia/ })).toBeInTheDocument();

    rerender(<Controlled resolveCountry={resolveKazakhstan} />);

    expect(screen.getByRole('button', { name: /Kazakhstan/ })).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'kz' }));
  });

  it('keeps a manually selected country with a controlled inline resolver', async () => {
    function Controlled() {
      const [value, setValue] = useState('+79991234567');
      return (
        <PhoneInput
          value={value}
          onChange={setValue}
          resolveCountry={() => 'ru'}
          onlyCountries={['ru', 'kz']}
        />
      );
    }

    render(<Controlled />);
    await userEvent.click(screen.getByRole('button', { name: /Russia/ }));
    await userEvent.click(screen.getByRole('option', { name: /Kazakhstan/ }));
    await userEvent.type(screen.getByRole('textbox'), '8');

    expect(screen.getByRole('button', { name: /Kazakhstan/ })).toBeInTheDocument();
  });

  it('does not re-detect a shared area code from an inline resolver echo', () => {
    function Controlled() {
      const [value, setValue] = useState('+1');
      return (
        <PhoneInput
          defaultCountry="us"
          value={value}
          onChange={setValue}
          resolveCountry={() => undefined}
        />
      );
    }

    render(<Controlled />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+12045551234' } });

    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
  });

  it('switches to a resolved country sharing the selected dial code during auto-detection', () => {
    const onChange = jest.fn();
    const onCountryChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="ru"
        withCountryAutoDetect
        resolveCountry={(rawValue) => (rawValue.startsWith('+77') ? 'kz' : undefined)}
        onChange={onChange}
        onCountryChange={onCountryChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+77011234567' } });

    expect(screen.getByRole('button', { name: /Kazakhstan/ })).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'kz' }));
    expect(onChange).toHaveBeenLastCalledWith(
      '+77011234567',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'kz' }) })
    );
  });

  it.each([true, false])(
    'strips a typed Russian trunk prefix when opted in (international=%s)',
    async (international) => {
      const onChange = jest.fn();
      render(
        <PhoneInput
          defaultCountry="ru"
          international={international}
          nationalPrefixBehavior="strip"
          onChange={onChange}
        />
      );

      await userEvent.type(screen.getByRole('textbox'), '89991234567');

      expect(onChange).toHaveBeenLastCalledWith('+79991234567', expect.anything());
    }
  );

  it('preserves the first national digit after an opted-in trunk prefix', async () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" nationalPrefixBehavior="strip" onChange={onChange} />);

    await userEvent.type(screen.getByRole('textbox'), '88001234567');

    expect(onChange).toHaveBeenLastCalledWith('+78001234567', expect.anything());
  });

  it('strips a national prefix when typing over an existing number', async () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="ru"
        defaultValue="+78121234567"
        nationalPrefixBehavior="strip"
        onChange={onChange}
      />
    );
    const input = screen.getByRole('textbox');

    fireEvent.change(input, { target: { value: '8' } });
    await userEvent.type(input, '9991234567');

    expect(onChange).toHaveBeenLastCalledWith('+79991234567', expect.anything());
  });

  it('keeps a valid leading digit when editing a national number in strip mode', () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="ru"
        international={false}
        defaultValue="+78001234567"
        nationalPrefixBehavior="strip"
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '(800) 123-45-68' } });

    expect(onChange).toHaveBeenLastCalledWith('+78001234568', expect.anything());
  });

  it.each([false, true])(
    'keeps Kazakhstan national digits after clearing the input (autoDetect=%s)',
    async (withCountryAutoDetect) => {
      const onChange = jest.fn();
      render(
        <PhoneInput
          defaultCountry="kz"
          withCountryAutoDetect={withCountryAutoDetect}
          onChange={onChange}
        />
      );
      const input = screen.getByRole('textbox');

      await userEvent.clear(input);
      await userEvent.type(input, '7011234567');

      expect(onChange).toHaveBeenLastCalledWith(
        '+77011234567',
        expect.objectContaining({ country: expect.objectContaining({ iso2: 'kz' }) })
      );
    }
  );

  it('detects an unprefixed complete international number without duplicating its dial code', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="us" withCountryAutoDetect onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '12025551234' } });

    expect(onChange).toHaveBeenLastCalledWith('+12025551234', expect.anything());
  });

  it('keeps a short unprefixed international number with its selected dial code', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="de" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '4930123456' } });

    expect(onChange).toHaveBeenLastCalledWith('+4930123456', expect.anything());
  });

  it('prefers a selected country trunk prefix over an unprefixed foreign dial code when opted in', () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="ru"
        withCountryAutoDetect
        nationalPrefixBehavior="strip"
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '84951234567' } });

    expect(onChange).toHaveBeenLastCalledWith(
      '+74951234567',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'ru' }) })
    );
  });

  it('keeps national digits with auto-detection enabled in strip mode', () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="ru"
        withCountryAutoDetect
        nationalPrefixBehavior="strip"
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '9121234567' } });

    expect(onChange).toHaveBeenLastCalledWith(
      '+79121234567',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'ru' }) })
    );
  });

  it('still detects explicitly international numbers in strip mode', () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="ru"
        withCountryAutoDetect
        nationalPrefixBehavior="strip"
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+919876543210' } });

    expect(onChange).toHaveBeenLastCalledWith(
      '+919876543210',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'in' }) })
    );
  });

  it('keeps an explicitly entered international number when strip is enabled', () => {
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="ru" nationalPrefixBehavior="strip" onChange={onChange} />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+78121234567' } });

    expect(onChange).toHaveBeenLastCalledWith('+78121234567', expect.anything());
  });

  it('preserves pasted national prefixes when opted out', () => {
    const onChange = jest.fn();
    render(
      <PhoneInput defaultCountry="ru" nationalPrefixBehavior="preserve" onChange={onChange} />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '8999' } });

    expect(onChange).toHaveBeenLastCalledWith('+78999', expect.anything());
  });

  describe.each(['auto', 'strip'] as const)(
    'empty controlled input with %s prefix handling',
    (nationalPrefixBehavior) => {
      it.each([
        ['9161234567', '+79161234567', '+7 (916) 123-45-67'],
        ['9961234567', '+79961234567', '+7 (996) 123-45-67'],
        ['+78121234567', '+78121234567', '+7 (812) 123-45-67'],
        ['+78001002247', '+78001002247', '+7 (800) 100-22-47'],
        ['88121234567', '+78121234567', '+7 (812) 123-45-67'],
        ['89991234567', '+79991234567', '+7 (999) 123-45-67'],
        ['79991234567', '+79991234567', '+7 (999) 123-45-67'],
      ])('normalizes typed %s', async (typedValue, expectedValue, expectedDisplay) => {
        const onChange = jest.fn();

        function Controlled() {
          const [value, setValue] = useState('');
          return (
            <PhoneInput
              value={value}
              onChange={(rawValue, details) => {
                setValue(rawValue);
                onChange(rawValue, details);
              }}
              defaultCountry="ru"
              withCountryAutoDetect
              nationalPrefixBehavior={nationalPrefixBehavior}
            />
          );
        }

        render(<Controlled />);
        const input = screen.getByRole('textbox');
        await userEvent.type(input, typedValue);

        expect(input).toHaveValue(expectedDisplay);
        expect(onChange).toHaveBeenLastCalledWith(
          expectedValue,
          expect.objectContaining({ country: expect.objectContaining({ iso2: 'ru' }) })
        );
      });

      it('normalizes a pasted national number', async () => {
        const onChange = jest.fn();
        const user = userEvent.setup();

        function Controlled() {
          const [value, setValue] = useState('');
          return (
            <PhoneInput
              value={value}
              onChange={(rawValue, details) => {
                setValue(rawValue);
                onChange(rawValue, details);
              }}
              defaultCountry="ru"
              withCountryAutoDetect
              nationalPrefixBehavior={nationalPrefixBehavior}
            />
          );
        }

        render(<Controlled />);
        const input = screen.getByRole('textbox');
        await user.click(input);
        await user.paste('8 800 100 22 47');

        expect(input).toHaveValue('+7 (800) 100-22-47');
        expect(onChange).toHaveBeenLastCalledWith(
          '+78001002247',
          expect.objectContaining({ country: expect.objectContaining({ iso2: 'ru' }) })
        );
      });
    }
  );

  it.each([false, true])(
    'preserves explicit dial codes after clearing an uncontrolled input (autoDetect=%s)',
    async (withCountryAutoDetect) => {
      const onChange = jest.fn();
      render(
        <PhoneInput
          defaultCountry="ru"
          nationalPrefixBehavior="strip"
          withCountryAutoDetect={withCountryAutoDetect}
          onChange={onChange}
        />
      );
      const input = screen.getByRole('textbox');

      await userEvent.clear(input);
      await userEvent.type(input, '+78121234567');
      expect(input).toHaveValue('+7 (812) 123-45-67');
      expect(onChange).toHaveBeenLastCalledWith('+78121234567', expect.anything());

      await userEvent.clear(input);
      await userEvent.type(input, '78001002247');
      expect(input).toHaveValue('+7 (800) 100-22-47');
      expect(onChange).toHaveBeenLastCalledWith('+78001002247', expect.anything());
    }
  );

  it.each([false, true])(
    'strips a trunk prefix after a prop-prefilled dial code (controlled=%s)',
    async (controlled) => {
      function Controlled() {
        const [value, setValue] = useState('+7');
        return (
          <PhoneInput
            value={controlled ? value : undefined}
            defaultValue={controlled ? undefined : '+7'}
            onChange={setValue}
            defaultCountry="ru"
            nationalPrefixBehavior="strip"
          />
        );
      }

      render(<Controlled />);
      const input = screen.getByRole('textbox');
      await userEvent.type(input, '88121234567');
      expect(input).toHaveValue('+7 (812) 123-45-67');
    }
  );

  describe.each([false, true])('saved number with auto-detection=%s', (withCountryAutoDetect) => {
    it.each([
      ['89991234567', '+79991234567', '+7 (999) 123-45-67'],
      ['8121234567', '+78121234567', '+7 (812) 123-45-67'],
    ])(
      'normalizes %s after deleting national digits',
      async (digits, expectedValue, expectedDisplay) => {
        const onChange = jest.fn();
        function Controlled() {
          const [value, setValue] = useState('+79022134012');
          return (
            <PhoneInput
              value={value}
              onChange={(rawValue, details) => {
                setValue(rawValue);
                onChange(rawValue, details);
              }}
              defaultCountry="ru"
              withCountryAutoDetect={withCountryAutoDetect}
            />
          );
        }

        render(<Controlled />);
        const input = screen.getByRole('textbox') as HTMLInputElement;
        await userEvent.click(input);
        input.setSelectionRange(3, input.value.length);
        await userEvent.keyboard('{Backspace}');
        await userEvent.type(input, digits);

        expect(input).toHaveValue(expectedDisplay);
        expect(onChange).toHaveBeenLastCalledWith(
          expectedValue,
          expect.objectContaining({ formattedValue: expectedDisplay })
        );
      }
    );

    it.each(['auto', 'strip', 'preserve'] as const)(
      'does not emit hidden digits with %s prefix handling',
      async (nationalPrefixBehavior) => {
        const onChange = jest.fn();
        render(
          <PhoneInput
            defaultValue="+79161234567"
            defaultCountry="ru"
            withCountryAutoDetect={withCountryAutoDetect}
            nationalPrefixBehavior={nationalPrefixBehavior}
            onChange={onChange}
          />
        );

        await userEvent.type(screen.getByRole('textbox'), '89');
        expect(screen.getByRole('textbox')).toHaveValue('+7 (916) 123-45-67');
        expect(onChange).toHaveBeenLastCalledWith(
          '+79161234567',
          expect.objectContaining({ formattedValue: '+7 (916) 123-45-67' })
        );
      }
    );
  });

  it.each(['', '+7'])(
    'resets prefix handling when a controlled value is set to "%s" externally',
    async (resetValue) => {
      function Controlled() {
        const [value, setValue] = useState('');
        return (
          <>
            <PhoneInput
              value={value}
              onChange={setValue}
              defaultCountry="ru"
              nationalPrefixBehavior="strip"
            />
            <button type="button" onClick={() => setValue(resetValue)}>
              Reset
            </button>
          </>
        );
      }

      render(<Controlled />);
      const input = screen.getByRole('textbox');
      await userEvent.type(input, '+78121234567');
      expect(input).toHaveValue('+7 (812) 123-45-67');

      await userEvent.click(screen.getByRole('button', { name: 'Reset' }));
      await userEvent.type(input, '88121234567');
      expect(input).toHaveValue('+7 (812) 123-45-67');
    }
  );

  it('resets prefix handling when the country selector prefills a dial code', async () => {
    render(
      <PhoneInput
        defaultCountry="ru"
        defaultValue=""
        onlyCountries={['ru', 'kz']}
        nationalPrefixBehavior="strip"
      />
    );
    const input = screen.getByRole('textbox');
    await userEvent.type(input, '+7');
    await userEvent.click(screen.getByRole('button', { name: /Russia/ }));
    await userEvent.click(screen.getByRole('option', { name: /Russia/ }));
    await userEvent.type(input, '88121234567');

    expect(input).toHaveValue('+7 (812) 123-45-67');
  });

  it('preserves a national prefix typed into an empty input when opted out', async () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="ru"
        defaultValue=""
        nationalPrefixBehavior="preserve"
        onChange={onChange}
      />
    );

    await userEvent.type(screen.getByRole('textbox'), '8800');
    expect(onChange).toHaveBeenLastCalledWith('+78800', expect.anything());
  });

  it('supports controlled value', () => {
    const spy = jest.fn();
    render(<PhoneInput {...testProps} value="+12025551234" onChange={spy} />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('+1 (202) 555-1234');
  });

  it('opens dropdown on country button click', async () => {
    render(<PhoneInput {...testProps} />);
    expect(screen.queryByRole('listbox')).toBe(null);

    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    expect(screen.getByRole('listbox')).toBeVisible();
  });

  it.each([
    { searchable: true, withinPortal: true },
    { searchable: true, withinPortal: false },
    { searchable: false, withinPortal: true },
    { searchable: false, withinPortal: false },
  ])(
    'toggles the country dropdown once per mouse press (searchable=$searchable, withinPortal=$withinPortal)',
    async ({ searchable, withinPortal }) => {
      const user = userEvent.setup();
      const onDropdownOpen = jest.fn();
      const onDropdownClose = jest.fn();
      render(
        <PhoneInput
          {...testProps}
          searchable={searchable}
          comboboxProps={{ withinPortal, clickOutsideCapture: true }}
          onDropdownOpen={onDropdownOpen}
          onDropdownClose={onDropdownClose}
        />
      );
      const button = screen.getByRole('button', { name: /United States/ });

      await user.pointer({ target: button, keys: '[MouseLeft>]' });
      expect(button).toHaveAttribute('aria-expanded', 'true');
      await user.pointer('[/MouseLeft]');
      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(onDropdownOpen).toHaveBeenCalledTimes(1);

      await user.pointer({ target: button, keys: '[MouseLeft>]' });
      expect(button).toHaveAttribute('aria-expanded', 'false');

      await user.pointer({ target: button, keys: '[/MouseLeft]' });
      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
      expect(onDropdownClose).toHaveBeenCalledTimes(1);
      expect(onDropdownOpen).toHaveBeenCalledTimes(1);

      await user.click(button);
      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(onDropdownOpen).toHaveBeenCalledTimes(2);

      await user.click(document.body);
      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(onDropdownClose).toHaveBeenCalledTimes(2);
    }
  );

  it('does not dismiss the dropdown on touchstart inside the country button', async () => {
    const onDropdownClose = jest.fn();
    render(<PhoneInput {...testProps} onDropdownClose={onDropdownClose} />);
    const button = screen.getByRole('button', { name: /United States/ });

    await userEvent.click(button);
    fireEvent.touchStart(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(onDropdownClose).not.toHaveBeenCalled();

    fireEvent.touchEnd(button);
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(onDropdownClose).toHaveBeenCalledTimes(1);
  });

  it('selects country from dropdown', async () => {
    render(<PhoneInput {...testProps} onlyCountries={['us', 'gb']} />);
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    await userEvent.click(screen.getByRole('option', { name: /United Kingdom/ }));

    expect(screen.getByRole('button', { name: /United Kingdom/ })).toHaveTextContent('GB');
  });

  it('calls onCountryChange when country is selected', async () => {
    const onCountryChange = jest.fn();
    render(
      <PhoneInput {...testProps} onlyCountries={['us', 'gb']} onCountryChange={onCountryChange} />
    );

    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    await userEvent.click(screen.getByRole('option', { name: /United Kingdom/ }));

    expect(onCountryChange).toHaveBeenCalledWith(
      expect.objectContaining({ iso2: 'gb', dialCode: '44' })
    );
  });

  it('filters dropdown with onlyCountries', async () => {
    render(<PhoneInput {...testProps} onlyCountries={['us', 'gb', 'de']} />);
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it('excludes countries with excludeCountries', async () => {
    render(
      <PhoneInput {...testProps} onlyCountries={['us', 'gb', 'de']} excludeCountries={['de']} />
    );
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(2);
    expect(screen.queryByRole('option', { name: /Germany/ })).toBe(null);
  });

  it('excludes the preferred-country separator from option positions and counts', async () => {
    render(
      <PhoneInput
        {...testProps}
        onlyCountries={['us', 'gb', 'de', 'fr']}
        preferredCountries={['gb', 'de']}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    const options = screen.getAllByRole('option');
    expect(options[0]).toHaveAttribute('value', 'gb');
    expect(options[1]).toHaveAttribute('value', 'de');
    expect(options[1].nextElementSibling).toHaveAttribute('aria-hidden', 'true');
    expect(options).toHaveLength(4);
    options.forEach((option, index) => {
      expect(option).toHaveAttribute('aria-posinset', String(index + 1));
      expect(option).toHaveAttribute('aria-setsize', '4');
    });
  });

  it('supports search in country dropdown', async () => {
    render(<PhoneInput {...testProps} />);
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    await userEvent.type(screen.getByPlaceholderText('Search countries'), 'Germany');

    const options = screen.getAllByRole('option');
    expect(options.length).toBeGreaterThanOrEqual(1);
    expect(options[0]).toHaveAttribute('value', 'de');
  });

  it('selects the first filtered option on Enter after typing in search', async () => {
    const onCountryChange = jest.fn();
    render(<PhoneInput {...testProps} onCountryChange={onCountryChange} />);
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    await userEvent.type(screen.getByPlaceholderText('Search countries'), 'germ');
    await userEvent.keyboard('{Enter}');

    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'de' }));
    expect(screen.getByRole('button', { name: /Germany/ })).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).toBe(null);
  });

  it('hides search when searchable is false', async () => {
    render(<PhoneInput {...testProps} searchable={false} />);
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    expect(screen.queryByPlaceholderText('Search countries')).toBe(null);
  });

  it('applies classNames to component parts', () => {
    render(<PhoneInput {...testProps} classNames={{ countryButton: 'custom-country-button' }} />);
    expect(screen.getByRole('button', { name: /United States/ })).toHaveClass(
      'custom-country-button'
    );
  });

  it('disables country button when disabled', () => {
    render(<PhoneInput {...testProps} disabled />);
    expect(screen.getByRole('button', { name: /United States/ })).toBeDisabled();
  });

  it('disables country button when readOnly', () => {
    render(<PhoneInput {...testProps} readOnly />);
    expect(screen.getByRole('button', { name: /United States/ })).toBeDisabled();
  });

  it('updates dial code in input when country changes', async () => {
    render(<PhoneInput {...testProps} defaultCountry="us" onlyCountries={['us', 'gb']} />);

    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    await userEvent.click(screen.getByRole('option', { name: /United Kingdom/ }));

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toContain('+44');
  });

  it('auto-detects country from typed dial code when withCountryAutoDetect is enabled', () => {
    const onCountryChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        defaultCountry="us"
        withCountryAutoDetect
        onCountryChange={onCountryChange}
      />
    );

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '+442071234567' } });

    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenCalledWith(
      expect.objectContaining({ iso2: 'gb', dialCode: '44' })
    );
  });

  it('detects country from a pasted international number without withCountryAutoDetect', () => {
    const onChange = jest.fn();
    const onCountryChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        defaultCountry="us"
        onChange={onChange}
        onCountryChange={onCountryChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+442071234567' } });

    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'gb' }));
    expect(onChange).toHaveBeenLastCalledWith('+442071234567', {
      formattedValue: '+44 2071 234567',
      country: expect.objectContaining({ iso2: 'gb', dialCode: '44' }),
    });
  });

  it('detects country while typing an international number without withCountryAutoDetect', async () => {
    const onChange = jest.fn();
    render(<PhoneInput {...testProps} defaultCountry="us" onChange={onChange} />);
    const input = screen.getByRole('textbox') as HTMLInputElement;

    await userEvent.clear(input);
    await userEvent.type(input, '+442071234567');

    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
    expect(input.value).toBe('+44 2071 234567');
    expect(onChange).toHaveBeenLastCalledWith('+442071234567', {
      formattedValue: '+44 2071 234567',
      country: expect.objectContaining({ iso2: 'gb' }),
    });
  });

  it('keeps a lone plus and an unmatched dial code as typed without withCountryAutoDetect', async () => {
    const onChange = jest.fn();
    const onCountryChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        defaultCountry="us"
        onChange={onChange}
        onCountryChange={onCountryChange}
      />
    );
    const input = screen.getByRole('textbox') as HTMLInputElement;

    await userEvent.clear(input);
    expect(onChange).toHaveBeenLastCalledWith('', expect.anything());

    await userEvent.type(input, '+');
    expect(input.value).toBe('+');
    expect(onChange).toHaveBeenLastCalledWith('+', expect.anything());

    await userEvent.type(input, '4');
    expect(input.value).toBe('+4');
    expect(onChange).toHaveBeenLastCalledWith('+4', expect.anything());
    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
  });

  it('keeps selected country when national digits are typed without withCountryAutoDetect', async () => {
    const onCountryChange = jest.fn();
    render(<PhoneInput {...testProps} defaultCountry="us" onCountryChange={onCountryChange} />);

    await userEvent.type(screen.getByRole('textbox'), '2045551234');

    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
  });

  it('does not switch country on area code without withCountryAutoDetect', () => {
    const onCountryChange = jest.fn();
    render(<PhoneInput {...testProps} defaultCountry="us" onCountryChange={onCountryChange} />);

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+12045551234' } });

    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
  });

  it('auto-detects a country sharing the dial code when its area code is typed', () => {
    const onCountryChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        defaultCountry="us"
        withCountryAutoDetect
        onCountryChange={onCountryChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+12045551234' } });

    expect(screen.getByRole('button', { name: /Canada/ })).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'ca' }));
  });

  it('keeps selected country sharing the dial code when no area code matches', () => {
    const onCountryChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        defaultCountry="ca"
        withCountryAutoDetect
        onCountryChange={onCountryChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+15' } });

    expect(screen.getByRole('button', { name: /Canada/ })).toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
  });

  it('re-guesses country from controlled value when onlyCountries changes', () => {
    const { rerender } = render(
      <PhoneInput
        {...testProps}
        value="+442071234567"
        onlyCountries={['us']}
        onChange={jest.fn()}
      />
    );
    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();

    rerender(
      <PhoneInput
        {...testProps}
        value="+442071234567"
        onlyCountries={['us', 'gb']}
        onChange={jest.fn()}
      />
    );
    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
  });

  it('calls onCountryChange when controlled value switches to another dial code', () => {
    const onCountryChange = jest.fn();
    const { rerender } = render(
      <PhoneInput
        {...testProps}
        value="+12025551234"
        onChange={jest.fn()}
        onCountryChange={onCountryChange}
      />
    );
    expect(onCountryChange).not.toHaveBeenCalled();

    rerender(
      <PhoneInput
        {...testProps}
        value="+442071234567"
        onChange={jest.fn()}
        onCountryChange={onCountryChange}
      />
    );
    expect(onCountryChange).toHaveBeenCalledTimes(1);
    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'gb' }));
  });

  it('does not call onCountryChange when controlled value keeps the same dial code without area match', () => {
    const onCountryChange = jest.fn();
    const { rerender } = render(
      <PhoneInput
        {...testProps}
        value="+1204"
        onChange={jest.fn()}
        onCountryChange={onCountryChange}
      />
    );
    expect(screen.getByRole('button', { name: /Canada/ })).toBeInTheDocument();

    rerender(
      <PhoneInput
        {...testProps}
        value="+15551234567"
        onChange={jest.fn()}
        onCountryChange={onCountryChange}
      />
    );
    expect(screen.getByRole('button', { name: /Canada/ })).toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
  });

  it('does not re-detect country from the component own onChange echo in controlled mode', async () => {
    const onCountryChange = jest.fn();
    function Controlled() {
      const [value, setValue] = useState('+1');
      return (
        <PhoneInput
          {...testProps}
          defaultCountry="us"
          value={value}
          onChange={setValue}
          onCountryChange={onCountryChange}
        />
      );
    }

    render(<Controlled />);
    await userEvent.type(screen.getByRole('textbox'), '4165550199');

    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('+1 (416) 555-0199');
    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
  });

  it('auto-detects a different dial code after a country was picked from the dropdown', async () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        withCountryAutoDetect
        onlyCountries={['us', 'gb', 'ca']}
        onChange={onChange}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    await userEvent.click(screen.getByRole('option', { name: /United Kingdom/ }));
    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+12025551234' } });

    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith('+12025551234', expect.anything());
  });

  it('keeps the lock when national digits are typed with international false', async () => {
    const onCountryChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        international={false}
        withCountryAutoDetect
        onlyCountries={['us', 'ca', 'eg']}
        onCountryChange={onCountryChange}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    await userEvent.click(screen.getByRole('option', { name: /United States/ }));
    onCountryChange.mockClear();

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '2045551234' } });

    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
  });

  it('keeps the selected country for national input with auto-detection enabled', () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="us"
        international={false}
        withCountryAutoDetect
        onChange={onChange}
      />
    );

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '2025551234' } });

    expect(onChange).toHaveBeenLastCalledWith(
      '+12025551234',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'us' }) })
    );
  });

  it('keeps the picked country on an area code match while locked', async () => {
    const onCountryChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        withCountryAutoDetect
        onlyCountries={['us', 'gb', 'ca']}
        onCountryChange={onCountryChange}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    await userEvent.click(screen.getByRole('option', { name: /United States/ }));
    onCountryChange.mockClear();

    fireEvent.change(screen.getByRole('textbox'), { target: { value: '+12045551234' } });

    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
    expect(onCountryChange).not.toHaveBeenCalled();
  });

  it('matches localized labels from getCountryLabel in search', async () => {
    const labels: Record<string, string> = { us: 'Estados Unidos', gb: 'Reino Unido' };
    render(
      <PhoneInput
        {...testProps}
        onlyCountries={['us', 'gb', 'de']}
        getCountryLabel={(country) => labels[country.iso2] ?? country.name}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Estados Unidos' }));
    await userEvent.type(screen.getByPlaceholderText('Search countries'), 'reino');

    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(1);
    expect(options[0]).toHaveAttribute('value', 'gb');
  });

  it('renders searchPlaceholder and selectCountryLabel', async () => {
    render(
      <PhoneInput
        label="Phone"
        searchPlaceholder="Buscar países"
        selectCountryLabel="Seleccionar país"
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Seleccionar país' }));
    expect(screen.getByPlaceholderText('Buscar países')).toBeInTheDocument();
  });

  it('renders renderFlag output in the country button and in options', async () => {
    render(
      <PhoneInput
        {...testProps}
        onlyCountries={['us', 'gb']}
        renderFlag={(country) => <span data-testid={`flag-${country?.iso2 ?? 'none'}`} />}
      />
    );

    const button = screen.getByRole('button', { name: /United States/ });
    expect(within(button).getByTestId('flag-us')).toBeInTheDocument();
    expect(button).not.toHaveTextContent('US');

    await userEvent.click(button);
    const options = screen.getAllByRole('option');
    expect(within(options[0]).getByTestId('flag-us')).toBeInTheDocument();
    expect(within(options[1]).getByTestId('flag-gb')).toBeInTheDocument();
  });

  it('renders no flag when renderFlag returns null', () => {
    const { container } = render(<PhoneInput {...testProps} renderFlag={() => null} />);
    const button = screen.getByRole('button', { name: /United States/ });
    expect(button).not.toHaveTextContent('US');
    expect(container.querySelectorAll('img')).toHaveLength(0);
  });

  it('auto-detects country from typed dial code when international is false', () => {
    const onChange = jest.fn();
    const onCountryChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        international={false}
        withCountryAutoDetect
        onChange={onChange}
        onCountryChange={onCountryChange}
      />
    );

    const input = screen.getByRole('textbox') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '+44' } });

    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
    expect(onCountryChange).toHaveBeenCalledWith(expect.objectContaining({ iso2: 'gb' }));
    expect(onChange).toHaveBeenLastCalledWith('+44', expect.anything());
    expect(input.value).toBe('');
  });

  it('does not display dial code prefix when international is false', async () => {
    const onChange = jest.fn();
    render(<PhoneInput {...testProps} international={false} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await userEvent.type(input, '2025551234');

    expect((input as HTMLInputElement).value).not.toContain('+1');
    expect(onChange).toHaveBeenLastCalledWith(
      '+12025551234',
      expect.objectContaining({ formattedValue: expect.any(String) })
    );
  });

  it('reads and emits national digits in controlled mode independently of display format', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const props = { ...testProps, valueFormat: 'national', withExtension: true, onChange } as const;
    const { rerender } = render(<PhoneInput {...props} value="4435551212x12" />);
    expect(screen.getByRole('textbox')).toHaveValue('+1 (443) 555-1212 x12');
    rerender(<PhoneInput {...props} international={false} value="303555121" />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('(303) 555-121');
    await user.type(input, '2');
    expect(onChange).toHaveBeenLastCalledWith(
      '3035551212',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'us' }) })
    );
    expect(input).toHaveValue('(303) 555-121');
    await user.clear(input);
    expect(onChange).toHaveBeenLastCalledWith('', expect.anything());
  });

  it('keeps national digits and extensions when changing country', async () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        international={false}
        valueFormat="national"
        defaultValue="3035551212x4"
        withExtension
        onlyCountries={['us', 'gb']}
        onChange={onChange}
      />
    );
    expect(screen.getByRole('textbox')).toHaveValue('(303) 555-1212 x4');
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    await userEvent.click(screen.getByRole('option', { name: /United Kingdom/ }));
    expect(onChange).toHaveBeenLastCalledWith(
      '3035551212x4',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'gb' }), extension: '4' })
    );
  });

  it('accepts national digits before a country is selected', async () => {
    const onChange = jest.fn();
    render(<PhoneInput valueFormat="national" onlyCountries={['us', 'gb']} onChange={onChange} />);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, '443');
    expect(input).toHaveValue('443');
    expect(onChange).toHaveBeenLastCalledWith('443', expect.objectContaining({ country: null }));
    await userEvent.click(screen.getByRole('button', { name: 'Select country' }));
    await userEvent.click(screen.getByRole('option', { name: /United States/ }));
    expect(input).toHaveValue('+1 (443');
  });

  it('displays the dial code while the national value is empty', async () => {
    const onChange = jest.fn();
    render(<PhoneInput {...testProps} valueFormat="national" onChange={onChange} />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveValue('+1 ');
    await userEvent.clear(input);
    await userEvent.type(input, '+44');
    expect(input).toHaveValue('+44 ');
    expect(onChange).toHaveBeenLastCalledWith(
      '',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'gb' }) })
    );
  });

  it.each(['+1 (303) 555-1212', '1 (303) 555-1212'])(
    'accepts a pasted number with its dial code in national display mode: %s',
    async (number) => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(<PhoneInput defaultCountry="us" international={false} onChange={onChange} />);
      const input = screen.getByRole('textbox');
      await user.click(input);
      await user.paste(number);
      expect(input).toHaveValue('(303) 555-1212');
      expect(onChange).toHaveBeenLastCalledWith('+13035551212', expect.anything());
    }
  );

  it('keeps the first national digit when editing a complete number', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<PhoneInput defaultCountry="kz" international={false} onChange={onChange} />);
    const input = screen.getByRole('textbox');
    await user.click(input);
    await user.paste('7012345678');
    await user.keyboard('{End}9');
    expect(input).toHaveValue('701 234-56-78');
    expect(onChange).toHaveBeenLastCalledWith('+77012345678', expect.anything());
    await user.paste('9');
    expect(input).toHaveValue('701 234-56-78');
    expect(onChange).toHaveBeenLastCalledWith('+77012345678', expect.anything());
  });

  it('distinguishes partial and whole-number pastes when the input event omits clipboard text', () => {
    const onChange = jest.fn();
    render(
      <PhoneInput
        defaultCountry="kz"
        defaultValue="+77019945678"
        international={false}
        onChange={onChange}
      />
    );
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input).toHaveValue('701 994-56-78');
    input.setSelectionRange(4, 6);
    fireEvent.paste(input);
    fireEvent.input(input, {
      inputType: 'insertFromPaste',
      data: null,
      target: { value: '701 2294-56-78' },
    });
    expect(onChange).toHaveBeenLastCalledWith('+77012294567', expect.anything());

    input.select();
    fireEvent.paste(input);
    fireEvent.input(input, {
      inputType: 'insertFromPaste',
      data: null,
      target: { value: '77019945678' },
    });
    expect(onChange).toHaveBeenLastCalledWith('+77019945678', expect.anything());
  });

  it('keeps cursor after inserted digit when international is false', async () => {
    render(<PhoneInput {...testProps} international={false} defaultValue="+12025551234" />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('(202) 555-1234');

    fireEvent.change(input, { target: { value: '(2092) 555-1234', selectionStart: 4 } });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    expect(input.value).toBe('(209) 255-5123');
    expect(input.selectionStart).toBe(4);
  });

  it('keeps cursor after digit inserted at the start of a short national value', async () => {
    render(<PhoneInput {...testProps} international={false} defaultValue="+12" />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).toBe('(2');

    fireEvent.change(input, { target: { value: '9(2', selectionStart: 1 } });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    expect(input.value).toBe('(92');
    expect(input.selectionStart).toBe(2);
  });

  it('sets aria-expanded and aria-controls on country button', async () => {
    render(<PhoneInput {...testProps} onlyCountries={['us', 'gb']} />);
    const button = screen.getByRole('button', { name: /United States/ });
    expect(button).toHaveAttribute('aria-haspopup', 'listbox');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).not.toHaveAttribute('aria-controls');

    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
  });

  it('places cursor at the start of national digits after country change when international is false', async () => {
    render(
      <PhoneInput
        {...testProps}
        international={false}
        onlyCountries={['us', 'gb']}
        defaultValue="+12025551234"
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    await userEvent.click(screen.getByRole('option', { name: /United Kingdom/ }));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input.value).not.toContain('+44');
    expect(input.selectionStart).toBe(0);
  });

  it('forwards autoComplete to the input', () => {
    render(<PhoneInput {...testProps} autoComplete="tel" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('autocomplete', 'tel');
  });

  it('moves focus to the input when non-searchable dropdown is opened from country button', async () => {
    render(<PhoneInput {...testProps} searchable={false} onlyCountries={['us', 'gb']} />);
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    expect(screen.getByRole('textbox')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('skips the preferred-country divider and selects an unmounted country', async () => {
    render(
      <PhoneInput
        {...testProps}
        searchable={false}
        onlyCountries={['us', 'gb']}
        preferredCountries={['us']}
        virtualizer={({ renderRow }) => renderRow(0)}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
  });

  it('does not open the country list on ArrowDown or ArrowUp in the phone input', async () => {
    const onDropdownOpen = jest.fn();
    render(<PhoneInput {...testProps} onDropdownOpen={onDropdownOpen} />);
    const input = screen.getByRole('textbox');
    await userEvent.click(input);

    await userEvent.keyboard('{ArrowDown}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute('aria-haspopup');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(screen.getByRole('button', { name: /United States/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(input).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(onDropdownOpen).not.toHaveBeenCalled();
  });

  it('supports keyboard navigation in non-searchable list opened from country button', async () => {
    render(<PhoneInput {...testProps} searchable={false} onlyCountries={['us', 'gb', 'ca']} />);
    const input = screen.getByRole('textbox');
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}');
    const selected = screen.getByRole('option', { name: /United States/ });
    expect(selected).toHaveAttribute('data-combobox-selected');
    expect(input).toHaveAttribute('aria-activedescendant', selected.id);
    expect(input).toHaveAttribute('aria-controls', screen.getByRole('listbox').id);
    expect(input).not.toHaveAttribute('aria-haspopup');

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
  });

  it('selects option with ArrowDown and Enter in search after opening from country button', async () => {
    render(<PhoneInput {...testProps} onlyCountries={['us', 'gb']} />);
    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    expect(screen.getByPlaceholderText('Search countries')).toHaveFocus();

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
  });

  it('updates button when controlled value changes via rerender', () => {
    const { rerender } = render(
      <PhoneInput {...testProps} value="+12025551234" onChange={jest.fn()} />
    );
    expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();

    rerender(<PhoneInput {...testProps} value="+442071234567" onChange={jest.fn()} />);
    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
  });

  it('infers country from defaultValue instead of defaultCountry', () => {
    render(<PhoneInput {...testProps} defaultValue="+442071234567" defaultCountry="us" />);
    expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
  });

  it('emits an empty value when input is cleared without withCountryAutoDetect', async () => {
    const onChange = jest.fn();
    render(<PhoneInput {...testProps} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await userEvent.type(input, '2025551234');
    await userEvent.clear(input);

    expect(onChange).toHaveBeenLastCalledWith('', {
      formattedValue: '',
      country: expect.objectContaining({ iso2: 'us' }),
    });
    expect((input as HTMLInputElement).value).toBe('');
  });

  it('keeps a controlled input empty after clearing its national digits', async () => {
    function Controlled() {
      const [value, setValue] = useState('+79991234567');
      return <PhoneInput defaultCountry="ru" value={value} onChange={setValue} />;
    }

    render(<Controlled />);
    const input = screen.getByRole('textbox') as HTMLInputElement;
    await userEvent.clear(input);

    expect(input.value).toBe('');
    expect(screen.getByRole('button', { name: /Russia/ })).toBeInTheDocument();
  });

  it('calls onChange with empty string when input is cleared with withCountryAutoDetect', async () => {
    const onChange = jest.fn();
    render(<PhoneInput {...testProps} withCountryAutoDetect onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await userEvent.type(input, '2025551234');
    await userEvent.clear(input);

    expect(onChange).toHaveBeenLastCalledWith(
      '',
      expect.objectContaining({ country: expect.objectContaining({ iso2: 'us' }) })
    );
  });

  it('clamps raw value to mask length when too many digits are typed', async () => {
    const onChange = jest.fn();
    render(<PhoneInput {...testProps} onChange={onChange} />);

    const input = screen.getByRole('textbox');
    await userEvent.type(input, '20255512349999');

    expect(onChange).toHaveBeenLastCalledWith('+12025551234', expect.anything());
  });

  it('renders listbox immediately when dropdownOpened is set', () => {
    render(<PhoneInput {...testProps} dropdownOpened />);
    expect(screen.getByRole('listbox')).toBeVisible();
  });

  it('calls onDropdownOpen and onDropdownClose', async () => {
    const onDropdownOpen = jest.fn();
    const onDropdownClose = jest.fn();
    render(
      <PhoneInput
        {...testProps}
        onlyCountries={['us', 'gb']}
        onDropdownOpen={onDropdownOpen}
        onDropdownClose={onDropdownClose}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /United States/ }));
    expect(onDropdownOpen).toHaveBeenCalled();

    await userEvent.click(screen.getByRole('option', { name: /United Kingdom/ }));
    expect(onDropdownClose).toHaveBeenCalled();
  });

  it('renders custom content with renderCountryOption', async () => {
    render(
      <PhoneInput
        {...testProps}
        onlyCountries={['us', 'gb']}
        renderCountryOption={(country) => (
          <span data-testid="custom-option">{`Custom-${country.iso2}`}</span>
        )}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /United States/ }));

    expect(screen.getByText('Custom-us')).toBeInTheDocument();
    expect(screen.getByText('Custom-gb')).toBeInTheDocument();
  });

  it('renders combobox chevron when withChevron is true', () => {
    const { container, rerender } = render(<PhoneInput {...testProps} />);
    expect(container.querySelector('[data-combobox-chevron]')).toBe(null);

    rerender(<PhoneInput {...testProps} withChevron />);
    expect(container.querySelector('[data-combobox-chevron]')).not.toBe(null);
  });

  it('renders placeholder icon with accessible name when no country is selected', () => {
    render(<PhoneInput label="Phone" />);
    const button = screen.getByRole('button', { name: 'Select country' });
    expect(button.querySelector('[data-phone-input-globe]')).not.toBe(null);
  });

  it('replaces placeholder icon with country code once a country is selected', async () => {
    render(<PhoneInput label="Phone" onlyCountries={['us', 'gb']} />);
    await userEvent.click(screen.getByRole('button', { name: 'Select country' }));
    await userEvent.click(screen.getByRole('option', { name: /United Kingdom/ }));

    const button = screen.getByRole('button', { name: 'United Kingdom' });
    expect(button.querySelector('[data-phone-input-globe]')).toBe(null);
    expect(button).toHaveTextContent('GB');
  });

  it('passes null to renderFlag instead of the placeholder icon when no country is selected', () => {
    const renderFlag = jest.fn(() => <span data-testid="custom-flag" />);
    render(<PhoneInput label="Phone" renderFlag={renderFlag} />);
    const button = screen.getByRole('button', { name: 'Select country' });
    expect(renderFlag).toHaveBeenCalledWith(null);
    expect(button.querySelector('[data-testid="custom-flag"]')).not.toBe(null);
    expect(button.querySelector('[data-phone-input-globe]')).toBe(null);
  });

  describe('country detection follows the resolved value', () => {
    it.each<FormMode>(['uncontrolled', 'controlled'])(
      'restores country and formatting after form.reset() in %s form mode',
      (mode) => {
        let form!: UseFormReturnType<{ phone: string }>;
        const onCountryChange = jest.fn();

        function Wrapper() {
          form = useForm({ mode, initialValues: { phone: '+12025550123' } });
          return (
            <PhoneInput
              {...testProps}
              defaultCountry="us"
              withCountryAutoDetect
              onCountryChange={onCountryChange}
              {...form.getInputProps('phone')}
            />
          );
        }

        render(<Wrapper />);
        const input = screen.getByRole('textbox') as HTMLInputElement;
        const initialDisplay = input.value;
        expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();

        fireEvent.change(input, { target: { value: '' } });
        fireEvent.change(input, { target: { value: '+442071234567' } });
        expect(form.getValues().phone).toBe('+442071234567');
        expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
        expect(onCountryChange).toHaveBeenCalledTimes(1);

        act(() => form.reset());
        expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
        expect(input.value).toBe(initialDisplay);
        expect(onCountryChange).toHaveBeenCalledTimes(2);
      }
    );

    it('detects country from the form value when remounted after a user change', () => {
      let form!: UseFormReturnType<{ phone: string }>;

      function Wrapper({ mounted }: { mounted: boolean }) {
        form = useForm({ initialValues: { phone: '+12025550123' } });
        return mounted ? (
          <PhoneInput {...testProps} withCountryAutoDetect {...form.getInputProps('phone')} />
        ) : null;
      }

      const { rerender } = render(<Wrapper mounted />);
      fireEvent.change(screen.getByRole('textbox'), { target: { value: '+442071234567' } });
      rerender(<Wrapper mounted={false} />);
      rerender(<Wrapper mounted />);
      expect(form.getValues().phone).toBe('+442071234567');
      expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();

      act(() => form.reset());
      expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
    });

    it('keeps detection unchanged for non-form controlled and uncontrolled callers', () => {
      function Controlled() {
        const [value, setValue] = useState('+12025550123');
        return (
          <>
            <PhoneInput {...testProps} withCountryAutoDetect value={value} onChange={setValue} />
            <button type="button" onClick={() => setValue('+12025550123')}>
              reset
            </button>
          </>
        );
      }

      const { unmount } = render(<Controlled />);
      fireEvent.change(screen.getByRole('textbox'), { target: { value: '+442071234567' } });
      expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'reset' }));
      expect(screen.getByRole('button', { name: /United States/ })).toBeInTheDocument();
      unmount();

      const onCountryChange = jest.fn();
      render(
        <PhoneInput
          {...testProps}
          defaultValue="+12025550123"
          withCountryAutoDetect
          onCountryChange={onCountryChange}
        />
      );
      fireEvent.change(screen.getByRole('textbox'), { target: { value: '+442071234567' } });
      expect(screen.getByRole('button', { name: /United Kingdom/ })).toBeInTheDocument();
      expect(onCountryChange).toHaveBeenCalledTimes(1);
    });
  });

  it('preserves an empty controlled value when defaultCountry is set', () => {
    render(<PhoneInput {...testProps} value="" onChange={() => {}} defaultCountry="us" />);
    expect(screen.getByRole('textbox')).toHaveValue('');
  });

  it('builds the value with the selected dial code when typing into an empty controlled input', async () => {
    const spy = jest.fn();
    render(<PhoneInput {...testProps} value="" onChange={spy} defaultCountry="us" />);
    await userEvent.type(screen.getByRole('textbox'), '2');
    expect(spy).toHaveBeenCalledWith('+12', expect.objectContaining({ formattedValue: '+1 (2' }));
  });

  it('does not display dial code for empty controlled value when international is false', () => {
    render(
      <PhoneInput
        {...testProps}
        value=""
        onChange={() => {}}
        defaultCountry="us"
        international={false}
      />
    );
    expect(screen.getByRole('textbox')).toHaveValue('');
  });
});
