import { useEffect, useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Checkbox } from './Checkbox';

export default { title: 'VoiceOver/Checkbox' };

function Choice({ label, cards }: { label: string; cards: boolean }) {
  return cards ? (
    <Checkbox.Card value={label}>
      <Checkbox.Indicator />
      {label}
    </Checkbox.Card>
  ) : (
    <Checkbox label={label} value={label} />
  );
}

function Formats({ cards }: { cards: boolean }) {
  const [value, setValue] = useState(['Print']);
  const all = value.length === 2;
  const master = {
    checked: all,
    indeterminate: value.length === 1,
    onChange: () => setValue(all ? [] : ['Print', 'Web']),
  };

  return (
    <>
      <VoiceOverStart />
      {cards ? (
        <Checkbox.Card {...master}>
          <Checkbox.Indicator />
          All formats
        </Checkbox.Card>
      ) : (
        <Checkbox label="All formats" {...master} />
      )}
      <Checkbox.Group
        name="formats"
        label="Export formats"
        description="Choose at least one format"
        error={value.length === 0 && 'Select a format'}
        value={value}
        onChange={setValue}
      >
        <Choice label="Print" cards={cards} />
        <Choice label="Web" cards={cards} />
      </Checkbox.Group>
      <div data-result>Formats: {value.join(', ') || 'none'}</div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Mixed() {
  return <Formats cards={false} />;
}

export function Cards() {
  return <Formats cards />;
}

function Channels({ cards }: { cards: boolean }) {
  return (
    <>
      <VoiceOverStart />
      <Checkbox.Group
        label="Receipt channels"
        description="Choose up to two channels"
        name="channels"
        defaultValue={['Email']}
        maxSelectedValues={2}
      >
        <Choice label="Text" cards={cards} />
        <Choice label="Email" cards={cards} />
        <Choice label="Push" cards={cards} />
      </Checkbox.Group>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Limit() {
  return <Channels cards={false} />;
}

export function CardLimit() {
  return <Channels cards />;
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <Checkbox.Group name="included" label="Included services" readOnly defaultValue={['Hosting']}>
        <Checkbox value="Hosting" label="Hosting" />
      </Checkbox.Group>
      <Checkbox.Group name="extras" label="Extra services" disabled>
        <Checkbox value="Support" label="Support" />
        <Checkbox.Card value="Training">
          <Checkbox.Indicator />
          Training
        </Checkbox.Card>
      </Checkbox.Group>
      <input aria-label="After" readOnly />
    </>
  );
}

function ControlledChannels({ cards, peer = false }: { cards: boolean; peer?: boolean }) {
  const [value, setValue] = useState(['Email', 'Text']);
  const [limit, setLimit] = useState(2);
  const after = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (value.includes('Email')) {
      return;
    }

    const record = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !after.current?.form) {
        return;
      }

      const active = document.activeElement;
      const focus =
        active === document.body
          ? 'body'
          : active?.getAttribute('data-channel') ||
            active?.getAttribute('aria-label') ||
            active?.getAttribute('role') ||
            active?.tagName;
      const submitted = new FormData(after.current.form).get('Channels');
      after.current.value = `Focus before Tab: ${focus}. Channels: ${submitted}`;
      document.removeEventListener('keydown', record, true);
    };

    document.addEventListener('keydown', record, true);
    return () => document.removeEventListener('keydown', record, true);
  }, [value]);

  return (
    <>
      <VoiceOverStart />
      <form data-cap={limit} onSubmit={(event) => event.preventDefault()}>
        <Checkbox.Group
          label="Channels"
          name="Channels"
          hiddenInputValuesSeparator=";"
          maxSelectedValues={limit}
          value={value}
          onChange={setValue}
        >
          {['Text', 'Email', 'Push', 'Fax'].map((label) => {
            const disabled = label === 'Fax' || (label === 'Text' && !peer);
            return cards ? (
              <Checkbox.Card key={label} data-channel={label} value={label} disabled={disabled}>
                <Checkbox.Indicator />
                {label}
              </Checkbox.Card>
            ) : (
              <Checkbox
                key={label}
                data-channel={label}
                value={label}
                label={label}
                disabled={disabled}
              />
            );
          })}
        </Checkbox.Group>
        <input ref={after} aria-label="After" readOnly />
      </form>
      <button type="button" onClick={() => setLimit(limit === 2 ? 1 : 2)}>
        {limit === 2 ? 'Limit to one' : 'Limit to two'}
      </button>
    </>
  );
}

export function Overcap() {
  return <ControlledChannels cards={false} />;
}

export function CardOvercap() {
  return <ControlledChannels cards />;
}

export function OvercapPeer() {
  return <ControlledChannels cards={false} peer />;
}

export function CardOvercapPeer() {
  return <ControlledChannels cards peer />;
}
