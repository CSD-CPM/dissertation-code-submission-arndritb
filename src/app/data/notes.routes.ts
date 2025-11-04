import { Routes } from '@angular/router';

import { noteResolver } from './note.resolver';
import {NotesEditorComponent} from "../features/notes/editor/notes-editor-component";
import {NotesListComponent} from "../features/notes/list/notes-list-component";

export const NOTES_ROUTES: Routes = [
  { path: 'g/:groupId/notes', component: NotesListComponent },
  {
    path: 'g/:groupId/notes/:noteId',
    component: NotesEditorComponent,
    resolve: { ready: noteResolver },
  },
];
