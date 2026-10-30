import type { DatesRangeValue } from '@mantine/dates';
import type { UseFormReturnType } from '@mantine/form';

export type LeaveType = 'vacation' | 'unpaid' | 'sick';

export type RequestStatus = 'approved' | 'pending' | 'rejected';

export type AbsenceType = 'vacation' | 'sick' | 'conference';

export interface TimeOffRequest {
  id: string;
  type: LeaveType;
  start: string;
  end: string;
  halfDayStart: boolean;
  halfDayEnd: boolean;
  returnToWork: string | null;
  workingDays: number;
  status: RequestStatus;
}

export interface TeammateAbsence {
  name: string;
  type: AbsenceType;
  start: string;
  end: string;
}

export interface TimeOffValues {
  type: LeaveType | '';
  period: DatesRangeValue<string>;
  halfDayStart: boolean;
  halfDayEnd: boolean;
  returnToWork: string | null;
}

export type TimeOffFormType = UseFormReturnType<TimeOffValues>;

export interface TimeOffContext {
  today: string;
  balance: number;
  requests: TimeOffRequest[];
}
