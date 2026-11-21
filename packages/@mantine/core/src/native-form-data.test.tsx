import { fireEvent } from '@testing-library/react';
import { renderWithAct, screen } from '@mantine-tests/core';
import {
  AngleSlider,
  Cascader,
  Checkbox,
  Chip,
  ColorInput,
  ColorPicker,
  ColorWheel,
  ComboboxPopover,
  Editable,
  FileButton,
  FileInput,
  Input,
  JsonInput,
  MaskInput,
  Mentions,
  MultiSelect,
  NativeSelect,
  NumberInput,
  PasswordInput,
  PhoneInput,
  PinInput,
  Radio,
  RangeSlider,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  TagsInput,
  TextInput,
  Textarea,
  TreeSelect,
} from './index';

const languages = [
  { value: 'js', label: 'JavaScript' },
  { value: 'ts', label: 'TypeScript' },
];

describe('native form submission', () => {
  it('submits both current RangeSlider endpoints after changing a thumb', async () => {
    const { container } = await renderWithAct(
      <form>
        <RangeSlider name="range" defaultValue={[20, 80]} />
      </form>
    );
    fireEvent.keyDown(screen.getAllByRole('slider')[0], { key: 'ArrowRight' });
    const data = new FormData(container.querySelector('form')!);
    expect(data.get('range_from')).toBe('21');
    expect(data.get('range_to')).toBe('80');
    expect(data.has('range')).toBe(false);
  });

  it.each<[string, React.ReactNode, unknown[]]>([
    ['Input', <Input name="field" aria-label="City" defaultValue="Paris" />, ['Paris']],
    [
      'Chip',
      <Chip name="field" value="yes" defaultChecked>
        Express delivery
      </Chip>,
      ['yes'],
    ],
    [
      'Chip.Group',
      <Chip.Group multiple defaultValue={['wifi', 'meal']}>
        <Chip name="field" value="wifi">
          Wi-Fi
        </Chip>
        <Chip name="field" value="meal">
          Meal
        </Chip>
      </Chip.Group>,
      ['wifi', 'meal'],
    ],
    ['ColorInput', <ColorInput name="field" label="Color" defaultValue="#228be6" />, ['#228be6']],
    [
      'MaskInput',
      <MaskInput name="field" label="Code" mask="99-99" defaultValue="1234" />,
      ['12-34'],
    ],
    [
      'PhoneInput',
      <PhoneInput name="field" label="Phone" defaultCountry="us" defaultValue="+12025551234" />,
      ['+1 (202) 555-1234'],
    ],
    ['Select', <Select name="field" label="Language" data={languages} defaultValue="js" />, ['js']],
    [
      'MultiSelect',
      <MultiSelect name="field" label="Languages" data={languages} defaultValue={['js', 'ts']} />,
      ['js,ts'],
    ],
    [
      'TagsInput',
      <TagsInput name="field" label="Tags" defaultValue={['work', 'home']} />,
      ['work,home'],
    ],
    [
      'TreeSelect',
      <TreeSelect
        name="field"
        label="Languages"
        mode="multiple"
        data={languages}
        defaultValue={['js', 'ts']}
      />,
      ['js,ts'],
    ],
    [
      'Cascader',
      <Cascader
        name="field"
        label="Location"
        data={[{ value: 'fr', label: 'France', children: [{ value: 'paris', label: 'Paris' }] }]}
        defaultValue={['fr', 'paris']}
      />,
      ['fr,paris'],
    ],
    [
      'Radio.Group',
      <Radio.Group name="field" label="Delivery" defaultValue="standard">
        <Radio value="standard" label="Standard" />
        <Radio value="express" label="Express" />
      </Radio.Group>,
      ['standard'],
    ],
    [
      'Mentions',
      <Mentions name="field" label="Comment" defaultValue="Hi @[Ada](ada)">
        <Mentions.Mention trigger="@" data={[{ id: 'ada', display: 'Ada' }]} />
      </Mentions>,
      ['Hi @[Ada](ada)'],
    ],
    [
      'FileButton',
      <FileButton name="field" multiple onChange={() => {}}>
        {(props) => (
          <button type="button" {...props}>
            Choose files
          </button>
        )}
      </FileButton>,
      [expect.any(File)],
    ],
    ['AngleSlider', <AngleSlider name="field" aria-label="Angle" defaultValue={120} />, ['120']],
    ['ColorWheel', <ColorWheel name="field" aria-label="Hue" defaultValue={90} />, ['90']],
    ['ColorPicker', <ColorPicker name="field" defaultValue="#228be6" />, ['#228be6']],
    ['Slider', <Slider name="field" aria-label="Volume" defaultValue={45} />, ['45']],
    ['PinInput', <PinInput name="field" aria-label="PIN" defaultValue="1234" />, ['1234']],
    ['Editable', <Editable name="field" aria-label="Title" defaultValue="Draft" />, ['Draft']],
    [
      'ComboboxPopover',
      <ComboboxPopover name="field" defaultValue="js" data={['js', 'ts']}>
        <ComboboxPopover.Target>
          <button type="button">Choose language</button>
        </ComboboxPopover.Target>
      </ComboboxPopover>,
      ['js'],
    ],
    ['NumberInput', <NumberInput name="field" label="Quantity" defaultValue={42} />, ['42']],
    [
      'SegmentedControl',
      <SegmentedControl name="field" data={['Small', 'Large']} defaultValue="Large" />,
      ['Large'],
    ],
    [
      'NativeSelect',
      <NativeSelect name="field" label="Size" data={['Small', 'Large']} defaultValue="Large" />,
      ['Large'],
    ],
    ['TextInput', <TextInput name="field" label="City" defaultValue="Paris" />, ['Paris']],
    ['Textarea', <Textarea name="field" label="Message" defaultValue="Hello" />, ['Hello']],
    [
      'PasswordInput',
      <PasswordInput name="field" label="Password" defaultValue="example" />,
      ['example'],
    ],
    [
      'JsonInput',
      <JsonInput name="field" label="Settings" defaultValue='{"enabled":true}' />,
      ['{"enabled":true}'],
    ],
    ['FileInput', <FileInput name="field" label="Attachments" multiple />, [expect.any(File)]],
    [
      'Radio',
      <Radio name="field" label="Standard" value="standard" defaultChecked />,
      ['standard'],
    ],
    ['Checkbox', <Checkbox name="field" label="Notify me" value="yes" defaultChecked />, ['yes']],
    [
      'Checkbox.Group',
      <Checkbox.Group name="field" label="Topics" defaultValue={['news', 'events']}>
        <Checkbox value="news" label="News" />
        <Checkbox value="events" label="Events" />
      </Checkbox.Group>,
      ['news,events'],
    ],
    ['Switch', <Switch name="field" label="Notify me" value="yes" defaultChecked />, ['yes']],
    [
      'Switch.Group',
      <Switch.Group name="field" label="Topics" defaultValue={['news', 'events']}>
        <Switch value="news" label="News" />
        <Switch value="events" label="Events" />
      </Switch.Group>,
      ['news,events'],
    ],
  ])('%s submits its uncontrolled value under the supplied name', async (_, field, expected) => {
    const { container } = await renderWithAct(<form>{field}</form>);
    const data = new FormData(container.querySelector('form')!);
    expect(data.getAll('field')).toEqual(expected);
  });
});
