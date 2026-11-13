import { Box, rem } from '@mantine/core';
import { DevIconProps } from './types';

export function PnpmIcon({ size, style, ...others }: DevIconProps) {
  return (
    <Box
      component="svg"
      {...others}
      preserveAspectRatio="xMidYMid"
      viewBox="0 0 256 256"
      xmlns="http://www.w3.org/2000/svg"
      style={[{ width: rem(size), height: rem(size) }, style]}
    >
      <path d="M0 0h76v76H0zm90 0h76v76H90zm90 0h76v76h-76zm0 90h76v76h-76z" fill="#F9AD00" />
      <path
        d="M90 90h76v76H90zM0 180h76v76H0zm90 0h76v76H90zm90 0h76v76h-76z"
        fill="currentColor"
      />
    </Box>
  );
}
