import { safePolygon, type HandleClose, type SafePolygonOptions } from '@floating-ui/react';

export function getSafePolygon(options?: SafePolygonOptions): HandleClose {
  const polygon = safePolygon(options);

  const handleClose: HandleClose = (context) => {
    const { open, elements, dataRef, x, y, tree, onClose } = context;

    if (!open || elements.floating) {
      return polygon(context);
    }

    onClose();

    return (event) => {
      const mountedContext = dataRef.current.floatingContext;

      if (mountedContext?.elements.floating) {
        polygon({ ...mountedContext, x, y, tree, onClose })(event);
      }
    };
  };

  handleClose.__options = polygon.__options;
  return handleClose;
}
