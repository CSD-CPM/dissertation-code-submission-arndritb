import { FieldValue, Timestamp } from '@angular/fire/firestore';

export type QuillDelta = { ops: Array<Record<string, any>> };

export interface Note {
  title: string;
  delta: QuillDelta;
  updatedAt: number | Timestamp | FieldValue;
  updatedBy: string;
  createdAt?: number | Timestamp | FieldValue;
  deletedAt?: number | Timestamp | FieldValue | null;
  tokens?: string[];
}

export interface NoteWithId extends Note {
  id: string;
}
