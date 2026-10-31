import type { UseFormReturnType } from '@mantine/form';

export interface Position {
  id: string;
  company: string;
  title: string;
  years: [string | null, string | null];
}

export interface JobApplicationValues {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  linkedin: string;
  currentTitle: string;
  yearsOfExperience: number | string;
  positions: Position[];
  startDate: string | null;
  salary: number | string;
  workMode: 'remote' | 'hybrid' | 'onsite' | '';
  notes: string;
}

export type ApplicationForm = UseFormReturnType<JobApplicationValues>;
