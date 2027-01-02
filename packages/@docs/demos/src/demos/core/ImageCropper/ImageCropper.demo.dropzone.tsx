import { useEffect, useState } from 'react';
import { ImageCropper, Stack, Text } from '@mantine/core';
import { Dropzone, IMAGE_MIME_TYPE } from '@mantine/dropzone';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useEffect, useState } from 'react';
import { ImageCropper, Stack, Text } from '@mantine/core';
import { Dropzone, IMAGE_MIME_TYPE } from '@mantine/dropzone';

function Demo() {
  const [src, setSrc] = useState<string>();

  useEffect(() => () => {
    if (src) {
      URL.revokeObjectURL(src);
    }
  }, [src]);

  return (
    <Stack maw={360} mx="auto">
      <Dropzone
        accept={IMAGE_MIME_TYPE}
        multiple={false}
        onDrop={([file]) => setSrc(URL.createObjectURL(file))}
      >
        <Text ta="center">Drop an image here or click to select one</Text>
      </Dropzone>
      {src && <ImageCropper src={src} aspectRatio={1} withControls />}
    </Stack>
  );
}
`;

function Demo() {
  const [src, setSrc] = useState<string>();

  useEffect(
    () => () => {
      if (src) {
        URL.revokeObjectURL(src);
      }
    },
    [src]
  );

  return (
    <Stack maw={360} mx="auto">
      <Dropzone
        accept={IMAGE_MIME_TYPE}
        multiple={false}
        onDrop={([file]) => setSrc(URL.createObjectURL(file))}
      >
        <Text ta="center">Drop an image here or click to select one</Text>
      </Dropzone>
      {src && <ImageCropper src={src} aspectRatio={1} withControls />}
    </Stack>
  );
}

export const dropzone: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};
