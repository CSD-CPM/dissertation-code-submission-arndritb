import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { NotesService } from './notes.service';
import { NotesStore } from './notes.store';

export const noteResolver: ResolveFn<boolean> = async (route: ActivatedRouteSnapshot) => {
  const groupId = route.paramMap.get('groupId')!;
  const noteId  = route.paramMap.get('noteId')!;
  const svc = inject(NotesService);
  const store = inject(NotesStore);

  if (store.getNote(groupId, noteId)) return true;

  let existing = await svc.getOnce(groupId, noteId);
  if (!existing) {
    await svc.initialize(groupId, noteId);
    existing = await svc.getOnce(groupId, noteId);
  }
  if (existing) {
    store.setNote(groupId, noteId, existing);
  }

  return true;
};
