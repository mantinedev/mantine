import { InfoIcon } from '@phosphor-icons/react';
import { Alert } from './Alert';

export default { title: 'Alert' };

export function Usage() {
  return (
    <Alert icon={<InfoIcon />} title="Information">
      Your changes have been saved.
    </Alert>
  );
}
