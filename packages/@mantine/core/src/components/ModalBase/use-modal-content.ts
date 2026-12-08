import { isEscapeHandledElsewhere } from './is-escape-handled-elsewhere';
import { useModalBaseContext } from './ModalBase.context';

export function useModalContentProps() {
  const ctx = useModalBaseContext();

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    const shouldTrigger = !isEscapeHandledElsewhere(event.target);
    shouldTrigger && event.key === 'Escape' && ctx.closeOnEscape && ctx.onClose();
  };

  return {
    focusTrapActive: ctx.opened && ctx.trapFocus,

    contentProps: {
      component: 'section' as const,
      onKeyDown: handleKeyDown,
      role: 'dialog' as const,
      tabIndex: -1,
      'aria-modal': true,
      'aria-describedby': ctx.bodyMounted ? ctx.getBodyId() : undefined,
      'aria-labelledby': ctx.titleMounted ? ctx.getTitleId() : undefined,
    },
  };
}
