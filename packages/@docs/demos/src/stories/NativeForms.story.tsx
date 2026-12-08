import { useRef, useState } from 'react';
import type { Decorator } from '@storybook/nextjs';
import * as Core from '@mantine/core';
import * as Dates from '@mantine/dates';
import { Dropzone as FileDropzone } from '@mantine/dropzone';

function Form({
  children,
  prepare,
}: {
  children: React.ReactNode;
  prepare?: (data: FormData) => void;
}) {
  const [entries, setEntries] = useState<[string, string][] | null>(null);
  return (
    <form
      style={{ padding: 32, maxWidth: 420 }}
      onSubmit={(event) => {
        event.preventDefault();
        const result: [string, string][] = [];
        const data = new FormData(event.currentTarget);
        prepare?.(data);
        data.forEach((value, key) => {
          result.push([key, value instanceof File ? value.name : value]);
        });
        setEntries(result);
      }}
    >
      {children}
      <button type="submit">Submit</button>
      <pre>
        <output>{entries && JSON.stringify(entries, null, 2)}</output>
      </pre>
    </form>
  );
}

const withForm: Decorator = (Story, context) =>
  context.parameters.ownForm ? (
    <Story />
  ) : (
    <Form>
      <Story />
    </Form>
  );
export default { title: 'Native forms', decorators: [withForm] };

export function DroppedFiles() {
  const attachments = useRef<File[]>([]);
  return (
    <Form
      prepare={(data) => attachments.current.forEach((file) => data.append('attachments', file))}
    >
      <FileDropzone
        onDrop={(files) => {
          attachments.current = files;
        }}
      >
        Drop or choose files
      </FileDropzone>
    </Form>
  );
}
DroppedFiles.parameters = { ownForm: true };

export function HueSlider() {
  const [value, setValue] = useState(180);
  return (
    <>
      <Core.HueSlider aria-label="Hue" value={value} onChange={setValue} />
      <input type="hidden" name="hue" value={value} />
    </>
  );
}

export function AlphaSlider() {
  const [value, setValue] = useState(0.5);
  return (
    <>
      <Core.AlphaSlider aria-label="Opacity" color="#228be6" value={value} onChange={setValue} />
      <input type="hidden" name="opacity" value={value} />
    </>
  );
}

export const Input = () => <Core.Input name="city" aria-label="City" defaultValue="Paris" />;

export const Chip = () => (
  <Core.Chip name="express" value="yes" defaultChecked>
    Express delivery
  </Core.Chip>
);

export const ChipGroup = () => (
  <Core.Chip.Group multiple defaultValue={['wifi', 'meal']}>
    <Core.Chip name="extras" value="wifi">
      Wi-Fi
    </Core.Chip>
    <Core.Chip name="extras" value="meal">
      Meal
    </Core.Chip>
  </Core.Chip.Group>
);

export const ColorInput = () => (
  <Core.ColorInput name="color" label="Color" defaultValue="#228be6" />
);

export const MaskInput = () => (
  <Core.MaskInput name="code" label="Code" mask="99-99" defaultValue="1234" />
);

export const PhoneInput = () => (
  <Core.PhoneInput name="phone" label="Phone" defaultCountry="us" defaultValue="+12025551234" />
);

export const Select = () => (
  <Core.Select
    name="language"
    label="Language"
    data={[
      { value: 'js', label: 'JavaScript' },
      { value: 'ts', label: 'TypeScript' },
    ]}
    defaultValue="js"
  />
);

export const MultiSelect = () => (
  <Core.MultiSelect
    name="languages"
    label="Languages"
    data={[
      { value: 'js', label: 'JavaScript' },
      { value: 'ts', label: 'TypeScript' },
    ]}
    defaultValue={['js', 'ts']}
  />
);

export const TagsInput = () => (
  <Core.TagsInput name="tags" label="Tags" defaultValue={['work', 'home']} />
);

export const TreeSelect = () => (
  <Core.TreeSelect
    name="languages"
    label="Languages"
    mode="multiple"
    data={[
      { value: 'js', label: 'JavaScript' },
      { value: 'ts', label: 'TypeScript' },
    ]}
    defaultValue={['js', 'ts']}
  />
);

export const Cascader = () => (
  <Core.Cascader
    name="location"
    label="Location"
    data={[{ value: 'fr', label: 'France', children: [{ value: 'paris', label: 'Paris' }] }]}
    defaultValue={['fr', 'paris']}
  />
);

export const RadioGroup = () => (
  <Core.Radio.Group name="delivery" label="Delivery" defaultValue="standard">
    <Core.Radio value="standard" label="Standard" />
    <Core.Radio value="express" label="Express" />
  </Core.Radio.Group>
);

export const Mentions = () => (
  <Core.Mentions name="comment" label="Comment" defaultValue="Hi @[Ada](ada)">
    <Core.Mentions.Mention trigger="@" data={[{ id: 'ada', display: 'Ada' }]} />
  </Core.Mentions>
);

export const FileButton = () => (
  <Core.FileButton name="attachments" multiple onChange={() => {}}>
    {(props) => (
      <button type="button" {...props}>
        Choose files
      </button>
    )}
  </Core.FileButton>
);

export const DateInput = () => (
  <Dates.DateInput
    name="birthday"
    label="Birthday"
    valueFormat="DD/MM/YYYY"
    defaultValue="2025-05-12"
  />
);

export const MaskedDateInput = () => (
  <Dates.MaskedDateInput name="birthday" label="Birthday" defaultValue="2025-05-12" />
);

export const DatePickerInput = () => (
  <Dates.DatePickerInput
    name="stay"
    label="Stay"
    type="range"
    defaultValue={['2025-05-12', '2025-05-16']}
  />
);

export const DateTimePicker = () => (
  <Dates.DateTimePicker name="meeting" label="Meeting" defaultValue="2025-05-12 14:30:00" />
);

export const WeekPickerInput = () => (
  <Dates.WeekPickerInput name="week" label="Week" defaultValue="2025-05-12" />
);

export const MonthPickerInput = () => (
  <Dates.MonthPickerInput name="month" label="Month" defaultValue="2025-05-01" />
);

export const QuarterPickerInput = () => (
  <Dates.QuarterPickerInput name="quarter" label="Quarter" defaultValue="2025-04-01" />
);

export const YearPickerInput = () => (
  <Dates.YearPickerInput name="year" label="Year" defaultValue="2025-01-01" />
);

export const TimeInput = () => <Dates.TimeInput name="alarm" label="Alarm" defaultValue="14:30" />;

export const TimePicker = () => (
  <Dates.TimePicker name="alarm" label="Alarm" format="12h" defaultValue="14:30" />
);

export const Dropzone = () => (
  <FileDropzone name="attachments" onDrop={() => {}}>
    Choose files
  </FileDropzone>
);

export const RangeSlider = () => (
  <Core.RangeSlider name="range" aria-label="Range" defaultValue={[20, 80]} />
);

export const AngleSlider = () => (
  <Core.AngleSlider name="angle" aria-label="Angle" defaultValue={120} />
);

export const ColorWheel = () => <Core.ColorWheel name="hue" aria-label="Hue" defaultValue={90} />;

export const ColorPicker = () => <Core.ColorPicker name="color" defaultValue="#228be6" />;

export const Slider = () => <Core.Slider name="volume" aria-label="Volume" defaultValue={45} />;

export const PinInput = () => <Core.PinInput name="pin" aria-label="PIN" defaultValue="1234" />;

export const Rating = () => <Core.Rating name="rating" defaultValue={4} />;

export const Editable = () => (
  <Core.Editable name="title" aria-label="Title" defaultValue="Draft" />
);

export const ComboboxPopover = () => (
  <Core.ComboboxPopover name="language" defaultValue="js" data={['js', 'ts']}>
    <Core.ComboboxPopover.Target>
      <button type="button">Choose language</button>
    </Core.ComboboxPopover.Target>
  </Core.ComboboxPopover>
);

export const NumberInput = () => (
  <Core.NumberInput name="quantity" label="Quantity" defaultValue={42} />
);

export const SegmentedControl = () => (
  <Core.SegmentedControl name="size" data={['Small', 'Large']} defaultValue="Large" />
);

export const NativeSelect = () => (
  <Core.NativeSelect name="size" label="Size" data={['Small', 'Large']} defaultValue="Large" />
);

export const TextInput = () => <Core.TextInput name="city" label="City" defaultValue="Paris" />;

export const Textarea = () => <Core.Textarea name="message" label="Message" defaultValue="Hello" />;

export const PasswordInput = () => (
  <Core.PasswordInput name="password" label="Password" defaultValue="example" />
);

export const JsonInput = () => (
  <Core.JsonInput name="settings" label="Settings" defaultValue='{"enabled":true}' />
);

export const Autocomplete = () => (
  <Core.Autocomplete name="city" label="City" data={['Paris', 'Lyon']} defaultValue="Paris" />
);

export const FileInput = () => <Core.FileInput name="attachments" label="Attachments" multiple />;

export const Radio = () => (
  <Core.Radio name="delivery" label="Standard" value="standard" defaultChecked />
);

export const Checkbox = () => (
  <Core.Checkbox name="notifications" label="Notify me" value="yes" defaultChecked />
);

export const CheckboxGroup = () => (
  <Core.Checkbox.Group name="topics" label="Topics" defaultValue={['news', 'events']}>
    <Core.Checkbox value="news" label="News" />
    <Core.Checkbox value="events" label="Events" />
  </Core.Checkbox.Group>
);

export const Switch = () => (
  <Core.Switch name="notifications" label="Notify me" value="yes" defaultChecked />
);

export const SwitchGroup = () => (
  <Core.Switch.Group name="topics" label="Topics" defaultValue={['news', 'events']}>
    <Core.Switch value="news" label="News" />
    <Core.Switch value="events" label="Events" />
  </Core.Switch.Group>
);
