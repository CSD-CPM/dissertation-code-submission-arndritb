import { Component, DestroyRef, effect, inject, signal } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import { NotesService } from "../../../data/notes.service";
import { NotesStore } from "../../../data/notes.store";
import { QuillDelta } from "../../../data/note.model";
import { debounceTime, map, Subject, takeUntil } from "rxjs";
import { FormsModule } from "@angular/forms";
import { GroupSectionNavComponent } from "../../groups/shared/group-section-nav.component";
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-notes-editor-component',
  imports: [
    IonicModule,
    FormsModule,
    GroupSectionNavComponent
  ],
  templateUrl: './notes-editor-component.html',
  styleUrl: './notes-editor-component.css'
})
export class NotesEditorComponent {
  #route = inject(ActivatedRoute);
  #svc = inject(NotesService);
  #store = inject(NotesStore);
  #destroy = inject(DestroyRef);

  groupId = this.#route.snapshot.paramMap.get('groupId')!;
  noteId  = this.#route.snapshot.paramMap.get('noteId')!;

  title = signal<string>('');
  delta = signal<QuillDelta>({ ops: [] });

  applyingRemote = signal<boolean>(false);

  private save$ = new Subject<{ title?: string; delta?: QuillDelta }>();

  noteSig = this.#store.noteComputed(this.groupId, this.noteId);

  constructor() {
    effect(() => {
      const n = this.noteSig();
      if (!n) return;
      this.applyingRemote.set(true);
      this.title.set(n.title ?? '');
      this.delta.set(n.delta ?? { ops: [] });
      queueMicrotask(() => this.applyingRemote.set(false));
    });

    this.save$
      .pipe(
        debounceTime(800),
        map((p) => ({ ...p, updatedAt: Date.now() })),
        takeUntil(this.onDestroy$()),
      )
      .subscribe(async (payload) => {
        await this.#svc.save(this.groupId, this.noteId, payload as any);
      });

    this.#svc.watch(this.groupId, this.noteId)
      .pipe(takeUntil(this.onDestroy$()))
      .subscribe((doc) => this.#store.setNote(this.groupId, this.noteId, doc));
  }

  onTitleInput(value: string | null | undefined) {
    const text = value ?? '';
    this.title.set(text);
    if (!this.applyingRemote()) this.save$.next({ title: text });
  }

  onEditorChanged(quillDelta: QuillDelta) {
    this.delta.set(quillDelta);
    if (!this.applyingRemote()) this.save$.next({ delta: quillDelta, title: this.title() });
  }

  private onDestroy$() {
    const end$ = new Subject<void>();
    this.#destroy.onDestroy(() => end$.next());
    return end$;
  }
}
