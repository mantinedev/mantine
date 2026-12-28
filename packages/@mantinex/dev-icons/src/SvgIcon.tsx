import { Box, rem } from '@mantine/core';
import { DevIconProps } from './types';

export function SvgIcon({ size, style, ...others }: DevIconProps) {
  return (
    <Box
      component="svg"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 1000"
      style={[{ width: rem(size), height: rem(size) }, style]}
      {...others}
    >
      <path
        fill="#ed8b00"
        d="M0 0h840a160 160 0 01160 160v680a160 160 0 01-160 160H160A160 160 0 010 840V0z"
      />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="72"
        d="M180 320h640M250 680c0-480 500-480 500 0"
      />
      <circle fill="#fff" cx="180" cy="320" r="72" />
      <circle fill="#fff" cx="820" cy="320" r="72" />
      <path fill="#fff" d="M400 220h200v200H400zM150 580h200v200H150zM650 580h200v200H650z" />
    </Box>
  );
}
