import { Injectable, inject } from '@angular/core';
import {
  Firestore,
  doc,
  getDoc,
  updateDoc,
  setDoc,
  collection,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  addDoc,
  CollectionReference,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Auth } from '@angular/fire/auth';
import { Note, NoteWithId, QuillDelta } from './note.model';
import { tokensOf } from '../utils/tokens';
import { GamificationService } from './gamification.service';

@Injectable({ providedIn: 'root' })
export class NotesService {
  #fs = inject(Firestore);
  #auth = inject(Auth);
  #gamification = inject(GamificationService);

  private noteRef(groupId: string, noteId: string) {
    return doc(this.#fs, `groups/${groupId}/notes/${noteId}`);
  }
  private notesCol(groupId: string): CollectionReference {
    return collection(
      this.#fs,
      `groups/${groupId}/notes`,
    ) as CollectionReference;
  }

  private currentUid(): string {
    return this.#auth.currentUser?.uid ?? 'system';
  }

  private normalize(id: string, data: Note): NoteWithId {
    const normalizeTimestamp = (value: any) =>
      value?.toMillis?.() ?? value ?? null;
    return {
      id,
      ...data,
      updatedAt: normalizeTimestamp(data.updatedAt),
      createdAt: normalizeTimestamp(data.createdAt ?? data.updatedAt),
      deletedAt: data.deletedAt ?? null,
    };
  }

  async getOnce(groupId: string, noteId: string): Promise<NoteWithId | null> {
    const snap = await getDoc(this.noteRef(groupId, noteId));
    if (!snap.exists()) return null;
    return this.normalize(snap.id, snap.data() as Note);
  }
  getNote$(groupId: string, noteId: string): Observable<NoteWithId | null> {
    return new Observable((sub) => {
      const unsub = onSnapshot(
        this.noteRef(groupId, noteId),
        (snap) => {
          sub.next(
            snap.exists() ? this.normalize(snap.id, snap.data() as Note) : null,
          );
        },
        (e) => sub.error(e),
      );
      return () => unsub();
    });
  }
  notes$(groupId: string): Observable<NoteWithId[]> {
    return new Observable((sub) => {
      const q = query(this.notesCol(groupId), orderBy('updatedAt', 'desc'));
      const unsub = onSnapshot(
        q,
        (snap) => {
          sub.next(
            snap.docs.map((d) => this.normalize(d.id, d.data() as Note)),
          );
        },
        (e) => sub.error(e),
      );
      return () => unsub();
    });
  }

  private buildTokens(
    title?: string | null,
    delta?: QuillDelta | null,
  ): string[] {
    const plain = (delta?.ops || [])
      .map((o: any) => (typeof o.insert === 'string' ? o.insert : ''))
      .join('');
    const tokens = Array.from(
      new Set([...tokensOf(title || '', 12), ...tokensOf(plain, 25)]),
    ).slice(0, 25);
    return tokens;
  }

  watchList(groupId: string): Observable<NoteWithId[]> {
    return this.notes$(groupId);
  }

  watch(groupId: string, noteId: string): Observable<NoteWithId | null> {
    return this.getNote$(groupId, noteId);
  }

  async create(groupId: string, title: string): Promise<string> {
    const col = this.notesCol(groupId);
    const delta: QuillDelta = { ops: [] };
    const finalTitle = title || 'Untitled note';
    const docRef = await addDoc(col, {
      title: finalTitle,
      delta,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: this.currentUid(),
      deletedAt: null,
      tokens: this.buildTokens(finalTitle, delta),
    } as Note);

    const uid = this.currentUid();
    if (uid && uid !== 'system') {
      try {
        await this.#gamification.awardXpForNoteCreation(uid);
        console.log(`Awarded XP for note creation to user ${uid}`);
      } catch (error) {
        console.error('Failed to award XP for note creation:', error);
      }
    }

    return docRef.id;
  }

  async initialize(
    groupId: string,
    noteId: string,
    title = 'Untitled note',
  ): Promise<void> {
    await setDoc(
      this.noteRef(groupId, noteId),
      {
        title,
        delta: { ops: [] },
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        updatedBy: this.currentUid(),
        deletedAt: null,
        tokens: this.buildTokens(title, { ops: [] }),
      } as Note,
      { merge: true },
    );
  }

  async save(groupId: string, noteId: string, data: Partial<Note>) {
    const update: any = {
      updatedAt: serverTimestamp(),
      updatedBy: this.currentUid(),
    };

    let title = data.title;
    let delta = data.delta;

    if (title !== undefined) update.title = title;
    if (delta) update.delta = delta;

    if (title === undefined || !delta) {
      const existing = await this.getOnce(groupId, noteId);
      if (existing) {
        if (title === undefined) {
          title = existing.title;
          update.title ??= existing.title;
        }
        if (!delta) {
          delta = existing.delta;
          update.delta ??= existing.delta;
        }
      }
    }

    update.tokens = this.buildTokens(title ?? '', delta ?? { ops: [] });
    await updateDoc(this.noteRef(groupId, noteId), update);
  }

  async patch(groupId: string, noteId: string, data: Partial<Note>) {
    await this.save(groupId, noteId, data);
  }

  async softDelete(groupId: string, noteId: string) {
    await updateDoc(this.noteRef(groupId, noteId), {
      deletedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: this.currentUid(),
    });
  }

  async restore(groupId: string, noteId: string) {
    await updateDoc(this.noteRef(groupId, noteId), {
      deletedAt: null,
      updatedAt: serverTimestamp(),
      updatedBy: this.currentUid(),
    });
  }
  async markAsRead(groupId: string, noteId: string, userId: string) {
    await updateDoc(this.noteRef(groupId, noteId), {
      lastReadBy: userId,
      lastReadAt: serverTimestamp(),
    } as any);
  }

  async toggleHelpful(
    groupId: string,
    noteId: string,
    uid: string,
    isHelpful: boolean,
  ) {
    const path = `groups/${groupId}/notes/${noteId}/reactions/${uid}`;
    const ref = doc(this.#fs, path);
    if (isHelpful) {
      await setDoc(
        ref,
        { type: 'helpful', createdAt: serverTimestamp() },
        { merge: true },
      );
    } else {
      await updateDoc(ref, { type: null } as any).catch(() => {});
    }
  }
}
