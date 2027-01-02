export function getInputState(
  error: React.ReactNode,
  warning: React.ReactNode,
  success: React.ReactNode
) {
  if (error) {
    return 'error';
  }

  if (warning) {
    return 'warning';
  }

  return success ? 'success' : undefined;
}
