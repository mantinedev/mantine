import { useEffect, useState } from 'react';
import {
  ActivationTrace,
  GuestForm,
  guestProps,
  VoiceOverStart,
} from '../../../../../../.storybook/VoiceOverStart';
import { DirectionProvider } from '../../core';
import type { ComboboxVirtualizerProps } from '../Combobox';
import { Cascader, type CascaderOption } from './Cascader';

export default { title: 'VoiceOver/Cascader' };

const data: CascaderOption[] = [
  {
    value: 'north',
    label: 'North',
    children: [
      {
        value: 'coast',
        label: 'Coast',
        children: [
          { value: 'north-bay', label: 'Bay' },
          { value: 'dock', label: 'Dock', disabled: true },
          { value: 'port', label: 'Port' },
        ],
      },
      { value: 'hill', label: 'Hill', children: [{ value: 'peak', label: 'Peak' }] },
    ],
  },
  {
    value: 'west',
    label: 'West',
    disabled: true,
    children: [{ value: 'west-bay', label: 'Bay' }],
  },
  {
    value: 'south',
    label: 'South',
    children: [{ value: 'lake', label: 'Lake', children: [{ value: 'south-bay', label: 'Bay' }] }],
  },
  { value: 'depot', label: 'Depot' },
];

const savedPath = ['north', 'coast', 'north-bay'];

export function ExternalLabel() {
  return (
    <>
      <VoiceOverStart />
      <span id="ports">Shipping destination</span>
      <Cascader aria-labelledby="ports" data={data} searchable />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Columns() {
  return (
    <>
      <VoiceOverStart />
      <Cascader label="Stop" name="choice" data={data} />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Intermediate() {
  return (
    <>
      <VoiceOverStart />
      <Cascader
        label="District"
        name="choice"
        data={data}
        changeOnSelect
        allowDeselect={false}
        expandTrigger="hover"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function WindowedTrace() {
  return (
    <>
      <Windowed />
      <ActivationTrace control="previous" />
    </>
  );
}

export function Windowed() {
  return (
    <>
      <VoiceOverStart />
      <Cascader
        label="Route"
        name="choice"
        data={data}
        defaultValue={savedPath}
        maxDisplayedLevels={2}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function SearchExample({ unmounted = false }: { unmounted?: boolean }) {
  const [value, setValue] = useState<string[] | null>(null);

  return (
    <>
      <VoiceOverStart />
      <Cascader
        label="Find stop"
        comboboxProps={unmounted ? { keepMounted: false } : undefined}
        name="choice"
        data={data}
        value={value}
        onChange={setValue}
        searchable
        required
        description="Enter a place name"
        error={value ? null : 'A stop is required'}
        nothingFoundMessage="No matching stops"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Search() {
  return <SearchExample />;
}

export function SearchUnmounted() {
  return <SearchExample unmounted />;
}

function LateDataExample({ unmounted = false }: { unmounted?: boolean }) {
  const [options, setOptions] = useState<CascaderOption[]>([]);

  return (
    <>
      <VoiceOverStart />
      <Cascader
        label="Delivery stop"
        comboboxProps={unmounted ? { keepMounted: false } : undefined}
        name="choice"
        data={options}
        defaultValue={savedPath}
        searchable
        loading={!options.length}
        nothingFoundMessage={options.length ? 'No deliveries' : 'Loading stops'}
        onSearchChange={(query) => {
          if (query === 'ba') {
            void Promise.resolve(data).then(setOptions);
          }
        }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function LateData() {
  return <LateDataExample />;
}

export function LateDataUnmounted() {
  return <LateDataExample unmounted />;
}

export function Empty() {
  return (
    <>
      <VoiceOverStart />
      <Cascader label="Empty schedule" name="choice" data={[]} searchable />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Flat() {
  return (
    <>
      <VoiceOverStart />
      <Cascader
        aria-label="Itinerary"
        name="choice"
        data={data}
        withColumns={false}
        defaultValue={savedPath}
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function TwoPaths({ count, selectedRowIndex, renderRow }: ComboboxVirtualizerProps) {
  const start = Math.max(0, selectedRowIndex - 1);
  return <>{Array.from({ length: Math.min(2, count - start) }, (_, i) => renderRow(start + i))}</>;
}

export function Virtual() {
  return (
    <>
      <VoiceOverStart />
      <Cascader
        label="Express"
        name="choice"
        data={data}
        searchable
        withColumns={false}
        virtualizer={TwoPaths}
        closeOnSelect
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Reverse() {
  return (
    <>
      <VoiceOverStart />
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <Cascader label="Return stop" name="choice" data={data} closeOnSelect />
      </DirectionProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Restricted() {
  return (
    <>
      <VoiceOverStart />
      <Cascader
        label="Past stop"
        name="choice"
        data={data}
        defaultValue={['north', 'coast', 'dock']}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Unavailable() {
  return (
    <>
      <VoiceOverStart />
      <Cascader
        label="Saved stop"
        name="choice"
        data={data}
        searchable
        defaultValue={savedPath}
        clearable
        readOnly
      />
      <Cascader
        label="Unavailable stop"
        name="locked"
        data={data}
        defaultValue={['depot']}
        clearable
        disabled
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function WindowedPaging() {
  useEffect(() => {
    const field = document.querySelector('[role="combobox"]');
    const after = document.querySelector<HTMLInputElement>('input[aria-label="After"]');
    const saved = document.querySelector<HTMLInputElement>('input[type="hidden"][name="choice"]');
    if (!field || !after || !saved) {
      return;
    }

    const previous = 'button[aria-label="Show previous levels"]';
    const next = 'button[aria-label="Show next levels"]';
    const events: string[] = [];
    const timers: number[] = [];
    let frozen = false;
    let last = '';

    const identify = (node: EventTarget | null) => {
      if (node === field) {
        return 'route';
      }
      if (node === document.body) {
        return 'body';
      }
      if (!(node instanceof Element)) {
        return 'none';
      }
      if (node.closest(previous)) {
        return 'prev';
      }
      if (node.closest(next)) {
        return 'next';
      }
      return node.closest('[role="option"]') ? 'option' : 'other';
    };
    const snapshot = (event: string) => {
      if (frozen) {
        return;
      }
      const expanded = field.getAttribute('aria-expanded') === 'true' ? 'open' : 'closed';
      const shown = (selector: string) =>
        !!document.querySelector(selector)?.getClientRects().length;
      const page = shown(previous) ? 'prev' : shown(next) ? 'next' : 'none';
      const state = `${identify(document.activeElement)} ${expanded} ${page}`;
      if (event !== 'change' || last !== state) {
        events.push(`${event} ${state}`);
        last = state;
      }
    };
    const observe = new MutationObserver(() => {
      if (events.length) {
        snapshot('change');
      }
    });
    observe.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['aria-expanded', 'style', 'hidden'],
    });
    const record = (event: Event) => {
      if (frozen) {
        return;
      }
      if (event instanceof KeyboardEvent) {
        if (event.key === 'Enter' && event.target === field) {
          snapshot('enter');
        }
        if (event.key === 'Escape') {
          snapshot(`escape ${identify(event.target)}`);
        }
        if (event.shiftKey && event.key === 'PageDown') {
          event.preventDefault();
          event.stopPropagation();
          snapshot('end');
          frozen = true;
          events.push(saved.value === 'north,coast,north-bay' ? 'bay' : 'changed');
          after.value = events.join(' ');
          after.focus();
        }
        return;
      }
      if (!events.length) {
        return;
      }
      if (event instanceof FocusEvent) {
        if (event.type === 'blur') {
          snapshot(`blur ${identify(event.target)} to ${identify(event.relatedTarget)}`);
        } else {
          snapshot(`focus ${identify(event.target)}`);
        }
        return;
      }
      snapshot(`${event.type} ${identify(event.target)}`);
      if (event.type === 'click') {
        queueMicrotask(() => snapshot('micro'));
        timers.push(window.setTimeout(() => snapshot('tick'), 0));
        timers.push(window.setTimeout(() => snapshot('settled'), 450));
      }
    };
    const types = ['keydown', 'blur', 'focus', 'pointerdown', 'mousedown', 'click'];
    for (const type of types) {
      document.addEventListener(type, record, true);
    }
    return () => {
      observe.disconnect();
      for (const type of types) {
        document.removeEventListener(type, record, true);
      }
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  return <Windowed />;
}

const guestOptions = [{ label: 'Ada', value: 'Ada' }];

export function OwnerSingleOutside() {
  return (
    <GuestForm>
      <Cascader {...guestProps} searchable data={guestOptions} />
    </GuestForm>
  );
}

export function OwnerSingleExplicit() {
  return (
    <GuestForm>
      <Cascader
        {...guestProps}
        searchable
        data={guestOptions}
        attributes={{ input: { form: 'booking' } }}
      />
    </GuestForm>
  );
}
