'use client';

import { useMemo, useState } from 'react';
import { Button, Group, Modal } from '@mantine/core';
import { parseShadows, type ShadowColor, type ShadowSettings, type ShadowSize } from '@/preview';
import type { ShadowPreset } from './shadow-presets';
import { ShadowsEditorContent } from './ShadowsGenerator';
import classes from './ShadowsGenerator.module.css';

interface ShadowsGeneratorModalProps {
  opened: boolean;
  initial: ShadowSettings;

  /** Shadows of the current theme, offered as a preset when they can be edited as layers */
  themeShadows: Record<ShadowSize, string> | null;
  getColorValue: (color: ShadowColor) => string;
  onSubmit: (settings: ShadowSettings) => void;
  onClose: () => void;
}

interface ModalContentProps extends Omit<ShadowsGeneratorModalProps, 'opened'> {}

function ModalContent({
  initial,
  themeShadows,
  getColorValue,
  onSubmit,
  onClose,
}: ModalContentProps) {
  const [state, setState] = useState(initial);

  const extraPresets = useMemo<ShadowPreset[]>(() => {
    const parsed = themeShadows ? parseShadows(themeShadows) : null;
    return parsed
      ? [{ name: 'Current theme', settings: { color: parsed.color, custom: parsed.custom } }]
      : [];
  }, [themeShadows]);

  return (
    <>
      <Modal.Body className={classes.modalBody}>
        <ShadowsEditorContent
          state={state}
          onChange={(update) => setState((current) => ({ ...current, ...update }))}
          mode="overlay"
          getColorValue={getColorValue}
          extraPresets={extraPresets}
        />
      </Modal.Body>
      <Modal.Footer className={classes.modalFooter}>
        <Group justify="flex-end" gap="xs" w="100%">
          <Button variant="default" onClick={onClose}>
            Discard
          </Button>
          <Button onClick={() => onSubmit(state)}>Apply shadows</Button>
        </Group>
      </Modal.Footer>
    </>
  );
}

export function ShadowsGeneratorModal({ opened, onClose, ...others }: ShadowsGeneratorModalProps) {
  return (
    <Modal.Root opened={opened} onClose={onClose} fullScreen>
      <Modal.Overlay />
      <Modal.Content>
        <Modal.Header>
          <Modal.Title>Shadows editor</Modal.Title>
          <Modal.CloseButton aria-label="Close shadows editor" />
        </Modal.Header>
        <ModalContent onClose={onClose} {...others} />
      </Modal.Content>
    </Modal.Root>
  );
}
