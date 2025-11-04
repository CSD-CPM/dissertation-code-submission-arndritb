import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NotesService } from '../../../data/notes.service';
import { NotesStore } from '../../../data/notes.store';
import { CommonModule, DatePipe } from '@angular/common';
import { GroupSectionNavComponent } from '../../groups/shared/group-section-nav.component';
import { LoadingSpinnerComponent } from '../../../ui/loading-spinner.component';
import { EmptyStateComponent } from '../../../ui/empty-state.component';
import { ErrorBannerComponent } from '../../../ui/error-banner.component';
import { NoteWithId } from '../../../data/note.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-notes-list-component',
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    DatePipe,
    GroupSectionNavComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ErrorBannerComponent
  ],
  templateUrl: './notes-list-component.html',
  styleUrl: './notes-list-component.css'
})
export class NotesListComponent {
  #route = inject(ActivatedRoute);
  #router = inject(Router);
  #svc = inject(NotesService);
  #store = inject(NotesStore);

  groupId = this.#route.snapshot.paramMap.get('groupId')!;
  q = signal<string>('');
  loading = true;
  err = '';

  private readonly notes = signal<NoteWithId[]>([]);

  filtered = computed(() => {
    const term = this.q().toLowerCase().trim();
    const items = this.notes();
    if (!term) return items;
    return items.filter((i) =>
      (i.title || '').toLowerCase().includes(term) ||
      JSON.stringify(i.delta?.ops || []).toLowerCase().includes(term)
    );
  });

  emptyTitle = computed(() => this.q().trim() ? 'No notes match that search' : 'No notes yet');
  emptySubtitle = computed(() => this.q().trim() ? '' : 'Create one to start capturing ideas.');

  constructor() {
    this.#store.setList(this.groupId, []);

    this.#svc.watchList(this.groupId)
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (items) => {
          this.#store.setList(this.groupId, items);
          this.notes.set(items);
          this.loading = false;
          this.err = '';
        },
        error: (error) => {
          this.err = error?.message ?? 'Failed to load notes';
          this.loading = false;
          this.notes.set([]);
          this.#store.setList(this.groupId, []);
        }
      });
  }

  onSearchInput(value: string | null | undefined) {
    this.q.set((value ?? '').toString());
  }

  displayUpdatedAt(note: NoteWithId): Date | null {
    const raw = note.updatedAt ?? note.createdAt;
    if (!raw) return null;
    if (typeof (raw as any).toDate === 'function') return (raw as any).toDate();
    if (typeof (raw as any).toMillis === 'function') return new Date((raw as any).toMillis());
    if (raw instanceof Date) return raw;
    if (typeof raw === 'number') return new Date(raw);
    return null;
  }

  async createNote() {
    const id = await this.#svc.create(this.groupId, 'Untitled note');
    this.#router.navigate(['../notes', id], { relativeTo: this.#route });
  }

  async softDelete(id: string) {
    await this.#svc.softDelete(this.groupId, id);
  }

  async restore(id: string) {
    await this.#svc.restore(this.groupId, id);
  }

  open(id: string) {
    this.#router.navigate(['../notes', id], { relativeTo: this.#route });
  }
}
