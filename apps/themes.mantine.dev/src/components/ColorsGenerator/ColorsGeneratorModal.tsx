'use client';

import { useState } from 'react';
import { Button, Group, Modal } from '@mantine/core';
import { type CustomColor, DEFAULT_COLOR_OPTIONS } from '@/preview';
import { GeneratorContent, useSuggestedName } from './ColorsGenerator';
import {
  DEFAULT_GENERATOR_STATE,
  type GeneratorResult,
  type GeneratorState,
  toGeneratorResult,
} from './params';
import classes from './ColorsGenerator.module.css';

interface ColorsGeneratorModalProps {
  opened: boolean;
  title: string;
  initial: GeneratorResult;
  /** Name of the edited color, the name is suggested from the base color when not set */
  initialName?: string;
  takenNames: Set<string>;
  submitLabel: string;
  onSubmit: (result: CustomColor) => void;
  onClose: () => void;
  onExitTransitionEnd?: () => void;
}

interface ModalContentProps extends Omit<
  ColorsGeneratorModalProps,
  'opened' | 'title' | 'onExitTransitionEnd'
> {}

function ModalContent({
  initial,
  initialName,
  takenNames,
  submitLabel,
  onSubmit,
  onClose,
}: ModalContentProps) {
  const [state, setState] = useState<GeneratorState>(() => ({
    ...DEFAULT_GENERATOR_STATE,
    color: initial.value,
    darkColor: initial.darkValue ?? null,
    name: initialName ?? null,
    virtual: Boolean(initial.dark),
    light: initial.light ?? DEFAULT_COLOR_OPTIONS,
    dark: initial.dark ?? DEFAULT_COLOR_OPTIONS,
  }));
  const [nameValid, setNameValid] = useState(true);
  const suggestedName = useSuggestedName(state.color, takenNames);
  const name = state.name ?? suggestedName;

  const result = toGeneratorResult(state);
  const canSubmit = Boolean(result) && nameValid && !takenNames.has(name);

  const submit = () => {
    if (result && canSubmit) {
      onSubmit({ name, ...result });
    }
  };

  return (
    <>
      <Modal.Body className={classes.modalBody}>
        <GeneratorContent
          state={state}
          onChange={(update) => setState((current) => ({ ...current, ...update }))}
          name={name}
          mode="overlay"
          takenNames={takenNames}
          keepNameOnPreset={Boolean(initialName)}
          onNameValidChange={setNameValid}
        />
      </Modal.Body>
      <Modal.Footer className={classes.modalFooter}>
        <Group justify="flex-end" gap="xs" w="100%">
          <Button variant="default" onClick={onClose}>
            Discard
          </Button>
          <Button onClick={submit} disabled={!canSubmit}>
            {submitLabel}
          </Button>
        </Group>
      </Modal.Footer>
    </>
  );
}

export function ColorsGeneratorModal({
  opened,
  title,
  onClose,
  onExitTransitionEnd,
  ...others
}: ColorsGeneratorModalProps) {
  return (
    <Modal.Root
      opened={opened}
      onClose={onClose}
      onExitTransitionEnd={onExitTransitionEnd}
      fullScreen
    >
      <Modal.Overlay />
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>{title}</Modal.Title>
          <Modal.CloseButton aria-label="Close colors generator" />
        </Modal.Header>
        <ModalContent onClose={onClose} {...others} />
      </Modal.Content>
    </Modal.Root>
  );
}
