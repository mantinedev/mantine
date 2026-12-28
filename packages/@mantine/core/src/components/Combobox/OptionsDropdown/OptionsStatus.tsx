import { Box } from '../../../core';
import { useComboboxContext } from '../Combobox.context';

interface OptionsStatusProps extends React.AriaAttributes {
  ref?: React.Ref<HTMLDivElement>;
  tabIndex?: number;
  visible: boolean;
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export function OptionsStatus({ visible, className, children, ...others }: OptionsStatusProps) {
  const ctx = useComboboxContext();

  return (
    <Box
      {...(visible && ctx.getStyles('options', { className }))}
      pos={visible ? undefined : 'absolute'}
      {...others}
      role="status"
      aria-live="polite"
      onMouseDown={(event) => event.preventDefault()}
    >
      {visible && children}
    </Box>
  );
}
