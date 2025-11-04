import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { computed, Injectable } from '@angular/core';
import { Note, NoteWithId } from './note.model';

interface NotesState {
  byKey: Record<string, Note | null>;
  lists: Record<string, any[]>;
}
const initial: NotesState = { byKey: {}, lists: {} };

@Injectable({ providedIn: 'root' })
export class NotesStore extends signalStore(
  { providedIn: 'root' },
  withState(initial),
  withMethods((store) => ({
    setNote(groupId: string, noteId: string, note: Note | null) {
      const key = `${groupId}:${noteId}`;
      patchState(store, { byKey: { ...store.byKey(), [key]: note } });
    },
    getNote(groupId: string, noteId: string) {
      return store.byKey()[`${groupId}:${noteId}`] ?? null;
    },
    noteComputed(groupId: string, noteId: string) {
      const key = `${groupId}:${noteId}`;
      return computed(() => store.byKey()[key] ?? null);
    },
    setList(groupId: string, items: any[]) {
      patchState(store, { lists: { ...store.lists(), [groupId]: items } });
    },
    listComputed(groupId: string) {
      return computed(() => store.lists()[groupId] ?? []);
    },
  }))
) {}
