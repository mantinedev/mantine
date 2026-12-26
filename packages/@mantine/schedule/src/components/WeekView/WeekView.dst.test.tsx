/**
 * @jest-environment ./jest.timezone-environment.ts
 * @timezone America/New_York
 */
import { createEvent, fireEvent } from '@testing-library/react';
import { render, screen } from '@mantine-tests/core';
import { WeekView } from './WeekView';

const fireDrag = (node: Element, type: 'dragStart' | 'drop') => {
  const event = createEvent[type](node);
  Object.defineProperty(event, 'dataTransfer', {
    value: {
      effectAllowed: 'move',
      types: ['application/json'],
      getData: jest.fn(),
      setData: jest.fn(),
    },
  });
  fireEvent(node, event);
};

describe('@mantine/schedule/WeekView on daylight saving time days', () => {
  it('runs in a time zone with daylight saving time', () => {
    expect(new Date(2026, 0, 15).getTimezoneOffset()).toBe(300);
    expect(new Date(2026, 6, 15).getTimezoneOffset()).toBe(240);
  });

  it('keeps the length of an all-day event dropped on a 25-hour day', () => {
    const onEventDrop = jest.fn();
    const { container } = render(
      <WeekView
        date="2026-10-28"
        withEventsDragAndDrop
        onEventDrop={onEventDrop}
        events={[
          {
            id: 1,
            title: 'All day',
            start: '2026-10-28 00:00:00',
            end: '2026-10-29 00:00:00',
            color: 'blue',
          },
        ]}
      />
    );

    fireDrag(container.querySelector('[data-event-id="1"]')!, 'dragStart');
    fireDrag(screen.getByRole('button', { name: 'All day 2026-11-01' }), 'drop');

    expect(onEventDrop).toHaveBeenCalledWith(
      expect.objectContaining({
        newStart: '2026-11-01 00:00:00',
        newEnd: '2026-11-02 00:00:00',
      })
    );
  });
});
