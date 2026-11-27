export function mergeElementProps<T extends Record<string, any>, U extends Record<string, any>>(
  attributes: T,
  props: U
): T & U {
  const merged: Record<string, any> = { ...attributes, ...props };
  for (const [key, handler] of Object.entries(props)) {
    const attributeHandler = attributes[key];
    if (
      key.startsWith('on') &&
      typeof handler === 'function' &&
      typeof attributeHandler === 'function' &&
      handler !== attributeHandler
    ) {
      merged[key] = (event: React.SyntheticEvent) => {
        handler(event);
        attributeHandler(event);
      };
    }
  }
  return merged as T & U;
}
