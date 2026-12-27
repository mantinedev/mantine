import { useEffect, useRef, useState } from 'react';
import { VoiceOverStart } from '../../../../.storybook/VoiceOverStart';
import { Notifications, NotificationsProps } from './Notifications';
import { createNotificationsStore, notifications, NotificationsStore } from './notifications.store';

export default { title: 'VoiceOver/Notifications' };

function Fixture({
  children,
  ...props
}: Omit<NotificationsProps, 'children'> & {
  children: (store: NotificationsStore) => React.ReactNode;
}) {
  const [store] = useState(createNotificationsStore);
  return (
    <>
      <VoiceOverStart />
      {children(store)}
      <Notifications store={store} autoClose={false} withinPortal={false} {...props} />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Card() {
  return (
    <Fixture withinPortal>
      {(store) => (
        <>
          <button
            onClick={() =>
              notifications.show({ id: 'backup', title: 'Backup', message: 'Disk is full' }, store)
            }
          >
            Check disk
          </button>
          <button
            onClick={() =>
              notifications.update(
                {
                  id: 'backup',
                  message: 'Drive available',
                  closeButtonProps: { 'aria-label': 'Dismiss backup' },
                },
                store
              )
            }
          >
            Retry
          </button>
        </>
      )}
    </Fixture>
  );
}

export function Queue() {
  return (
    <Fixture presentation="snackbar" limit={1}>
      {(store) => (
        <>
          <button
            onClick={() => {
              notifications.show({ id: 'upload', message: 'Report saved' }, store);
              notifications.show({ id: 'edit', message: 'Draft restored' }, store);
            }}
          >
            Save report
          </button>
          <button onClick={() => notifications.hide('upload', store)}>Next update</button>
        </>
      )}
    </Fixture>
  );
}

function RouteStack({ staticFront = false }: { staticFront?: boolean }) {
  return (
    <Fixture layout="stacked">
      {(store) => (
        <button
          onClick={() => {
            notifications.show(
              {
                id: 'map',
                message: 'Map loaded',
                closeButtonProps: { 'aria-label': 'Dismiss map' },
              },
              store
            );
            notifications.show(
              {
                id: 'road',
                priority: 1,
                message: 'Road closed',
                withCloseButton: !staticFront,
                closeButtonProps: { 'aria-label': 'Dismiss road' },
              },
              store
            );
            notifications.show(
              {
                id: 'path',
                message: 'Route updated',
                closeButtonProps: { 'aria-label': 'Dismiss route' },
              },
              store
            );
          }}
        >
          Load routes
        </button>
      )}
    </Fixture>
  );
}

export function Stacked() {
  return <RouteStack />;
}

export function StaticFront() {
  return <RouteStack staticFront />;
}

export function Progress() {
  const task = useRef<{ resolve: () => void; reject: () => void } | null>(null);
  return (
    <Fixture>
      {(store) => (
        <>
          <button
            onClick={() => {
              const request = new Promise<void>((resolve, reject) => {
                task.current = { resolve, reject };
              });
              notifications.promise(
                request,
                {
                  id: 'sync',
                  loading: { message: 'Sync in progress', allowClose: false, role: 'status' },
                  success: {
                    message: 'Sync complete',
                    allowClose: true,
                    role: 'status',
                    closeButtonProps: { 'aria-label': 'Dismiss sync' },
                  },
                  error: {
                    message: 'Sync failed',
                    allowClose: true,
                    role: 'alert',
                    closeButtonProps: { 'aria-label': 'Dismiss error' },
                  },
                },
                store
              );
            }}
          >
            Start sync
          </button>
          <button onClick={() => task.current?.resolve()}>Finish sync</button>
          <button onClick={() => task.current?.reject()}>Fail sync</button>
        </>
      )}
    </Fixture>
  );
}

function Timed({ stacked }: { stacked: boolean }) {
  return (
    <Fixture layout={stacked ? 'stacked' : 'default'} withAutoCloseProgress autoClose={4000}>
      {(store) => (
        <button
          onClick={() =>
            notifications.show(
              { message: 'Link copied', closeButtonProps: { 'aria-label': 'Dismiss link' } },
              store
            )
          }
        >
          Copy link
        </button>
      )}
    </Fixture>
  );
}

export function Expiring() {
  return <Timed stacked={false} />;
}

export function Paused() {
  return <Timed stacked />;
}

export function Custom() {
  const [store] = useState(createNotificationsStore);
  return (
    <>
      <VoiceOverStart />
      <button
        onClick={() =>
          notifications.show(
            { message: 'File archived', id: 'file', role: 'status', 'aria-label': 'File status' },
            store
          )
        }
      >
        Archive file
      </button>
      <Notifications
        store={store}
        withinPortal={false}
        autoClose={false}
        renderNotification={(notification) => (
          <>
            {notification.message}
            <button
              onClick={() => notifications.update({ id: 'file', message: 'File restored' }, store)}
            >
              Undo archive
            </button>
          </>
        )}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function PriorityStack({ mode }: { mode: 'promote' | 'control' | 'return' }) {
  const [store] = useState(createNotificationsStore);
  const evidence = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let timer: number | undefined;
    let updateFrom: string | null = null;
    const closed: string[] = [];
    const unsubscribe = store.subscribe(() => {
      const state = store.getState();
      const describe = (items: typeof state.notifications) =>
        items.map((item) => [
          item.id,
          item.priority,
          item.message,
          item.closeButtonProps?.['aria-label'],
        ]);

      if (evidence.current) {
        evidence.current.value = JSON.stringify({
          limit: state.limit,
          notifications: describe(state.notifications),
          queue: describe(state.queue),
          updateFrom,
          closed,
        });
      }
    });

    const scheduleUpdate = (event: React.FocusEvent<HTMLButtonElement>) => {
      if (timer !== undefined) {
        return;
      }

      const button = event.currentTarget;
      timer = window.setTimeout(() => {
        if (
          !document.hasFocus() ||
          document.activeElement !== button ||
          !button.isConnected ||
          button.closest('[inert]')
        ) {
          return;
        }

        updateFrom = button.getAttribute('aria-label');
        notifications.update(
          { id: 'route', message: 'Route blocked', ...(mode === 'control' ? {} : { priority: 3 }) },
          store
        );
      }, 2400);
    };

    for (const [id, priority, message] of [
      ['road', 2, 'Road closed'],
      ['map', 1, 'Map loaded'],
      ['route', 0, 'Checking route'],
    ] as const) {
      notifications.show(
        {
          id,
          priority,
          message,
          closeButtonProps: {
            'aria-label': `Dismiss ${id}`,
            onFocus: id === 'map' ? scheduleUpdate : undefined,
          },
          onClose: () => {
            closed.push(id);
          },
        },
        store
      );
    }

    return () => {
      window.clearTimeout(timer);
      unsubscribe();
      notifications.clean(store);
    };
  }, [mode, store]);

  return (
    <>
      <VoiceOverStart />
      <input type="hidden" data-stack-priority ref={evidence} />
      <Notifications
        store={store}
        layout="stacked"
        limit={2}
        withinPortal={false}
        autoClose={false}
      />
      <input
        aria-label="After"
        readOnly
        onFocus={() => {
          if (mode === 'return' && store.getState().queue.some((item) => item.id === 'map')) {
            notifications.update({ id: 'route', priority: 0, message: 'Route cleared' }, store);
          }
        }}
      />
    </>
  );
}

export function StackPriority() {
  return <PriorityStack mode="promote" />;
}

export function StackPriorityControl() {
  return <PriorityStack mode="control" />;
}

export function StackPriorityReturn() {
  return <PriorityStack mode="return" />;
}
