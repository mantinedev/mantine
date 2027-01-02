export function isColorExpression(color: string) {
  return (
    color.startsWith('color-mix(') || color.startsWith('oklab(') || color.startsWith('color(from ')
  );
}
