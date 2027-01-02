import { useEffect, useRef, useState } from 'react';
import { ImageSquare, UploadSimple } from '@phosphor-icons/react';
import { Button, Group, Image, Input, Stack, Text } from '@mantine/core';
import { Dropzone, IMAGE_MIME_TYPE } from '@mantine/dropzone';
import type { FieldProps } from '../types';
import classes from './FileField.module.css';

export function FileField({ field, form, path }: FieldProps) {
  const file = form.values.values[field.key] as File | null;
  const image = field.type === 'image';
  const [rejection, setRejection] = useState('');
  const previewRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!image || !file || !previewRef.current) {
      return;
    }
    const url = URL.createObjectURL(file);
    previewRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file, image]);

  return (
    <Input.Wrapper
      label={field.label}
      description={field.description}
      withAsterisk={field.required}
      error={form.errors[path] || rejection}
      withBlockChildren
    >
      {file ? (
        <Group className={classes.selected} wrap="nowrap">
          {image && <Image ref={previewRef} alt={file.name} w={160} h={120} fit="cover" />}
          <div className={classes.details}>
            <Text size="sm" fw={500}>
              {file.name}
            </Text>
            <Text size="xs">{(file.size / 1024).toFixed(1)} KB</Text>
          </div>
          <Button variant="default" onClick={() => form.setFieldValue(path, null)}>
            Remove {field.label.toLowerCase()}
          </Button>
        </Group>
      ) : (
        <Dropzone
          accept={image ? IMAGE_MIME_TYPE : undefined}
          maxFiles={1}
          mih={140}
          data-path={`content-entry-${path}`}
          data-invalid={form.errors[path] || rejection ? true : undefined}
          onDrop={([next]) => {
            form.setFieldValue(path, next);
            setRejection('');
          }}
          onReject={() => setRejection(image ? 'File type must be an image' : 'Choose one file')}
        >
          <Stack align="center" justify="center" gap={4} mih={140}>
            {image ? <ImageSquare size={30} /> : <UploadSimple size={30} />}
            <Text size="sm">Drag {image ? 'an image' : 'a file'} here or click to select</Text>
            <Text size="xs">One {image ? 'image' : 'file'}</Text>
          </Stack>
        </Dropzone>
      )}
    </Input.Wrapper>
  );
}
