import { Injectable, inject } from '@angular/core';
import { Auth } from '@angular/fire/auth';
import { getDatabase, ref, set, onValue, remove } from '@angular/fire/database';

@Injectable({ providedIn: 'root' })
export class TypingService {
  private auth = inject(Auth);
  private db = getDatabase();

  async setTyping(scope: 'dm'|'g', id: string, isTyping: boolean) {
    const uid = this.auth.currentUser?.uid;
    if (!uid) return;
    const r = ref(this.db, `typing/${scope}/${id}/${uid}`);
    if (isTyping) await set(r, true);
    else await remove(r);
  }

  watchTyping(scope: 'dm'|'g', id: string, cb: (uids: string[]) => void) {
    const r = ref(this.db, `typing/${scope}/${id}`);
    return onValue(r, snap => {
      const val = snap.val() || {};
      cb(Object.keys(val));
    });
  }
}
