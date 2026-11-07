'use client';

import { useState } from 'react';
import { Button, Group, Modal } from '@mantine/core';
import { DEFAULT_COLOR_OPTIONS } from '@/preview';
import { GeneratorContent } from './ColorsGenerator';
import {
  DEFAULT_GENERATOR_STATE,
  type GeneratorResult,
  type GeneratorState,
  toGeneratorResult,
} from './params';
import classes from './ColorsGenerator.module.css';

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

  const result = toGeneratorResult(state);

  const submit = () => {
    if (result) {
      onSubmit(result);
    }
  };

  return (
    <>
      <Modal.Body className={classes.modalBody}>
        <GeneratorContent
          state={state}
          onChange={(update) => setState((current) => ({ ...current, ...update, name }))}
          name={name}
          mode="overlay"
        />
      </Modal.Body>
      <Modal.Footer className={classes.modalFooter}>
        <Group justify="flex-end" gap="xs" w="100%">
          <Button variant="default" onClick={onClose}>
            Discard
          </Button>
          <Button onClick={submit} disabled={!result}>
            {submitLabel}
          </Button>
        </Group>
      </Modal.Footer>
    </>
  );
}

export function ColorsGeneratorModal({ opened, onClose, ...others }: ColorsGeneratorModalProps) {
  return (
    <Modal.Root opened={opened} onClose={onClose} fullScreen>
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
