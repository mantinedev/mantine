'use client';

import { useCallback, useState } from 'react';
import {
  createNotificationsStore,
  notifications,
  type NotificationData,
} from '@mantine/notifications';

export function usePresetNotifications() {
  const [store] = useState(createNotificationsStore);

  const show = useCallback(
    (message: string, options?: Omit<NotificationData, 'message'>) => {
      notifications.clean(store);
      notifications.show({ ...options, message, withCloseButton: false }, store);
    },
    [store]
  );

  return { store, show };
}
