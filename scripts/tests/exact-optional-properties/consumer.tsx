import { Button, Chip, ChipGroupContext, CloseButton, Input } from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { Dropzone } from '@mantine/dropzone';
import { Spotlight } from '@mantine/spotlight';

declare const disabled: boolean | undefined;
declare const id: string | undefined;

export const examples = (
  <>
    <Button color={disabled ? 'gray' : undefined} />
    <CloseButton disabled={disabled} />
    <Input id={id} disabled={disabled} required={disabled} />
    <Input.Wrapper required={disabled} />
    <DateInput disabled={disabled} />
    <Spotlight.Search id={id} />
    <Dropzone.FullScreen autoFocus={disabled} onDrop={() => {}}>
      Drop files here
    </Dropzone.FullScreen>
  </>
);

export const chipGroupCustomProvider = (
  <ChipGroupContext
    value={{ multiple: false, isChipSelected: (value) => value === 'a', onChange: () => {} }}
  >
    <Chip value="a">A</Chip>
  </ChipGroupContext>
);
