import { Injectable, inject } from '@angular/core';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';
import {
  getDatabase, ref, onDisconnect, set, serverTimestamp, update, Database
} from '@angular/fire/database';

@Injectable({ providedIn: 'root' })
export class PresenceService {
  private auth = inject(Auth);
  private db = inject(Database);

  constructor() {
    onAuthStateChanged(this.auth, (u) => {
      if (!u) return;
      const statusRef = ref(this.db, `status/${u.uid}`);

      onDisconnect(statusRef).set({
        state: 'offline',
        last_changed: serverTimestamp(),
      });

      set(statusRef, {
        state: 'online',
        last_changed: serverTimestamp(),
      });

      const onVis = () => update(statusRef, {
        state: document.hidden ? 'away' : 'online',
        last_changed: serverTimestamp(),
      });
      document.addEventListener('visibilitychange', onVis);
    });
  }
}
