import { Injectable, inject } from '@angular/core';
import { Auth, updateProfile } from '@angular/fire/auth';
import {
  Firestore, doc, setDoc, getDoc, onSnapshot
} from '@angular/fire/firestore';
import {
  Storage, ref, uploadBytesResumable, getDownloadURL
} from '@angular/fire/storage';
import { Observable } from 'rxjs';

export type UserDoc = {
  displayName?: string | null;
  photoURL?: string | null;
  email?: string | null;
  createdAt?: any;
};

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private auth = inject(Auth);
  private fs = inject(Firestore);
  private storage = inject(Storage);

  userDoc$(uid: string): Observable<UserDoc & { id: string }> {
    const r = doc(this.fs, `users/${uid}`);
    return new Observable(sub => {
      const u = onSnapshot(r, s => sub.next({ id: s.id, ...(s.data() as any) }), sub.error);
      return () => u();
    });
  }

  async setDisplayName(name: string) {
    const u = this.auth.currentUser!;
    await updateProfile(u, { displayName: name });
    await setDoc(doc(this.fs, `users/${u.uid}`), { displayName: name, email: u.email ?? null }, { merge: true });
  }

  async uploadAvatar(file: File, onProgress?: (pct: number)=>void) {
    const u = this.auth.currentUser!;
    const safe = file.name.replace(/[^\w.\-]+/g, '_');
    const path = `avatars/${u.uid}/${Date.now()}_${safe}`;
    const task = uploadBytesResumable(ref(this.storage, path), file, { contentType: file.type });

    await new Promise<void>((res, rej) => {
      task.on('state_changed',
        s => onProgress?.(Math.round((s.bytesTransferred / s.totalBytes) * 100)),
        rej, () => res());
    });

    const url = await getDownloadURL(task.snapshot.ref);
    await updateProfile(u, { photoURL: url });
    await setDoc(doc(this.fs, `users/${u.uid}`), { photoURL: url }, { merge: true });
    return url;
  }
}
