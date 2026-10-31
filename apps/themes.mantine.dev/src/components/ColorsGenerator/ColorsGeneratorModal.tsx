'use client';

import { useState } from 'react';
import { Button, Group, Modal, ScrollArea } from '@mantine/core';
import {
  type CustomColor,
  DEFAULT_COLOR_OPTIONS,
  isDefaultColorOptions,
  toBaseColor,
} from '@/preview';
import { GeneratorContent } from './ColorsGenerator';
import { DEFAULT_GENERATOR_STATE, type GeneratorState } from './params';

export type GeneratorResult = Omit<CustomColor, 'name'>;

interface ColorsGeneratorModalProps {
  opened: boolean;
  name: string;
  initial: GeneratorResult;
  submitLabel: string;
  onSubmit: (result: GeneratorResult) => void;
  onClose: () => void;
}

interface ModalContentProps extends Omit<ColorsGeneratorModalProps, 'opened'> {}

function ModalContent({ name, initial, submitLabel, onSubmit, onClose }: ModalContentProps) {
  const [state, setState] = useState<GeneratorState>(() => ({
    ...DEFAULT_GENERATOR_STATE,
    color: initial.value,
    darkColor: initial.darkValue ?? null,
    name,
    virtual: Boolean(initial.dark),
    light: initial.light ?? DEFAULT_COLOR_OPTIONS,
    dark: initial.dark ?? DEFAULT_COLOR_OPTIONS,
  }));

  const value = toBaseColor(state.color);
  const darkValue = state.virtual && state.darkColor ? toBaseColor(state.darkColor) : null;

  const submit = () => {
    if (!value) {
      return;
    }

    onSubmit({
      value,
      ...(!isDefaultColorOptions(state.light) && { light: state.light }),
      ...(state.virtual && { dark: state.dark }),
      ...(darkValue && darkValue !== value && { darkValue }),
    });
  };

  return (
    <>
      <Modal.Body>
        <GeneratorContent
          state={state}
          onChange={(update) => setState((current) => ({ ...current, ...update, name }))}
          name={name}
          mode="overlay"
        />
      </Modal.Body>
      <Modal.Footer>
        <Group justify="flex-end" gap="xs" w="100%">
          <Button variant="default" onClick={onClose}>
            Discard
          </Button>
          <Button onClick={submit} disabled={!value}>
            {submitLabel}
          </Button>
        </Group>
      </Modal.Footer>
    </>
  );
}

export function ColorsGeneratorModal({ opened, onClose, ...others }: ColorsGeneratorModalProps) {
  return (
    <Modal.Root
      opened={opened}
      onClose={onClose}
      fullScreen
      scrollAreaComponent={ScrollArea.Autosize}
    >
      <Modal.Overlay />
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Colors generator</Modal.Title>
          <Modal.CloseButton aria-label="Close colors generator" />
        </Modal.Header>
        <ModalContent onClose={onClose} {...others} />
      </Modal.Content>
    </Modal.Root>
  );
}
