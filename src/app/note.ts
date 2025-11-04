import type { Timestamp } from 'firebase/firestore';
export type QuillDelta = { ops: Array<Record<string, unknown>> };

export interface Note {
  id: string;
  title: string;
  content: string;
  delta?: QuillDelta;
  participants: string[];
  readBy?: Record<string, Timestamp>;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
