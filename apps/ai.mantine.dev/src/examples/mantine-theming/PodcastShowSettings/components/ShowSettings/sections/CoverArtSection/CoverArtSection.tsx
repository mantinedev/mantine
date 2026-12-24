'use client';

import { useState } from 'react';
import { IconPhoto, IconUpload, IconX } from '@tabler/icons-react';
import { Image, Input, Stack, Text } from '@mantine/core';
import { Dropzone } from '@mantine/dropzone';
import { SettingsSection } from '../../SettingsSection';
import type { SettingsFormType } from '../../types';
import {
  COVER_MAX,
  COVER_MIN,
  COVER_TYPES,
  describeRejection,
  validateCover,
} from './cover-validation';
import classes from './CoverArtSection.module.css';

export function CoverArtSection({ form }: { form: SettingsFormType }) {
  const cover = form.useWatchValue('cover');
  const title = form.useWatchValue('details.title');
  const author = form.useWatchValue('details.author');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleDrop = async ([file]: File[]) => {
    setChecking(true);
    const url = URL.createObjectURL(file);
    const problem = await validateCover(file, url);
    setChecking(false);

    if (problem) {
      URL.revokeObjectURL(url);
      setError(problem);
      return;
    }
    setError(null);
    form.setFieldValue('cover', { url, fileName: file.name });
  };

  return (
    <SettingsSection
      id="cover"
      title="Cover art"
      description="The square image listeners see next to every episode."
    >
      <div className={classes.layout}>
        <Stack gap="sm">
          <Image
            src={cover.url}
            alt={`Cover art of ${title}`}
            radius="md"
            className={classes.preview}
          />
          <Text size="xs" truncate>
            {cover.fileName ? `New cover: ${cover.fileName}` : 'Current cover'}
          </Text>
          <div>
            <Text size="xs" mb={6}>
              In podcast apps
            </Text>
            <div className={classes.appRow}>
              <Image src={cover.url} alt="" radius="sm" className={classes.thumb} />
              <div className={classes.appTexts}>
                <Text size="sm" className={classes.appTitle} truncate>
                  {title || 'Untitled show'}
                </Text>
                <Text size="xs" truncate>
                  {author || 'Author'}
                </Text>
              </div>
            </div>
          </div>
        </Stack>

        <Input.Wrapper
          label="Upload a new cover"
          description={`Square JPG or PNG, from ${COVER_MIN}×${COVER_MIN} to ${COVER_MAX}×${COVER_MAX} px`}
          error={error}
          withBlockChildren
        >
          <Dropzone
            accept={COVER_TYPES}
            multiple={false}
            loading={checking}
            onDrop={handleDrop}
            onReject={(rejections) => setError(describeRejection(rejections))}
            className={classes.dropzone}
            data-invalid={error ? true : undefined}
            aria-invalid={!!error}
          >
            <Stack align="center" justify="center" gap={4} mih={180}>
              <Dropzone.Accept>
                <IconUpload size={32} stroke={1.5} />
              </Dropzone.Accept>
              <Dropzone.Reject>
                <IconX size={32} stroke={1.5} />
              </Dropzone.Reject>
              <Dropzone.Idle>
                <IconPhoto size={32} stroke={1.5} />
              </Dropzone.Idle>
              <Text size="sm" ta="center" mt="xs">
                Drag an image here or click to pick a file
              </Text>
              <Text size="xs" ta="center">
                One image, JPG or PNG
              </Text>
            </Stack>
          </Dropzone>
        </Input.Wrapper>
      </div>
    </SettingsSection>
  );
}
