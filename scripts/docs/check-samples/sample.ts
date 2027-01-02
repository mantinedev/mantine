import { createHash } from 'node:crypto';

export interface Sample {
  source: string;
  name: string;
  files: { fileName: string; code: string }[];
  line?: number;
}

export function hash(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 16);
}

export function isScript(name: string) {
  return /\.(?:[cm]?[jt]s|[jt]sx)$/i.test(name);
}
