import { expect, it } from '@jest/globals';
import { conflictMessage } from './BookModal';
import { addDays, appointmentConflict, generateDay, roomFits, TODAY } from './data';

it('checks room eligibility even when the requested treatment room is free', () => {
  const day = generateDay(TODAY);
  expect(conflictMessage(TODAY, 'Video review', 1080, 0, 'Room 1', day)).not.toBeNull();
  expect(conflictMessage(TODAY, 'Video review', 1080, 0, 'Video', day)).toBeNull();
  expect(conflictMessage(TODAY, 'Follow-up', 1080, 0, 'Room 2', day)).toBeNull();
});

it('assigns generated appointments to rooms that support the treatment', () => {
  const day = generateDay(addDays(TODAY, 1));
  expect(day.filter((appointment) => !roomFits(appointment.type, appointment.room))).toEqual([]);
});

it('allows a free restore but rejects a partial overlap for either required resource', () => {
  const day = generateDay(TODAY);
  const original = day.find((appointment) => appointment.patient === 'Alan Hughes')!;
  const neighbor = {
    ...original,
    id: 'new',
    start: original.start + 15,
    status: 'booked' as const,
  };
  expect(appointmentConflict(original, day)).toBeNull();
  expect(appointmentConflict(original, [{ ...original, status: 'booked' }])).toBeNull();
  expect(appointmentConflict(original, [...day, { ...neighbor, prac: 0 }])).toMatch(/Room 1/);
  expect(appointmentConflict(original, [...day, { ...neighbor, room: 'Room 2' }])).toMatch(
    /Raj Patel/
  );
  expect(
    appointmentConflict(original, [...day, { ...neighbor, start: original.start + original.dur }])
  ).toBeNull();
});
