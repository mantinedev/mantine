type KeyHandler = React.KeyboardEventHandler<HTMLDivElement>;
type KeyHandlers = Pick<React.DOMAttributes<HTMLDivElement>, 'onKeyDown' | 'onKeyDownCapture'>;

export function getThumbKeyHandlers(
  applyKey: KeyHandler,
  props: KeyHandlers,
  attributes?: KeyHandlers
): KeyHandlers {
  const compose = (direct?: KeyHandler, attribute?: KeyHandler): KeyHandler | undefined =>
    direct || attribute
      ? (event) => {
          direct?.(event);
          if (attribute !== direct) {
            attribute?.(event);
          }
          if (event.isPropagationStopped() && !event.defaultPrevented) {
            applyKey(event);
          }
        }
      : undefined;

  return {
    onKeyDown: compose(props.onKeyDown, attributes?.onKeyDown),
    onKeyDownCapture: compose(props.onKeyDownCapture, attributes?.onKeyDownCapture),
  };
}
