import { createTheme } from '@mantine/core';

export const theme = createTheme({
  components: {
    Select: { defaultProps: { checkIconPosition: 'right' } },
  },
});
