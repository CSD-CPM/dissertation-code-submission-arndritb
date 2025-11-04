import { inject, Injectable } from '@angular/core';
import {
  Firestore, doc, setDoc, getDoc, serverTimestamp, addDoc,
  collection, CollectionReference, DocumentReference,
  onSnapshot, orderBy, query, where, limit
} from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Observable } from 'rxjs';

type DM = {
  participants: string[];
  createdAt: any;
  updatedAt: any;
  lastMessage?: string;
  lastSenderId?: string;
};

type Message = {
  text: string;
  senderId: string;
  createdAt: any;
  readBy?: Record<string, boolean>;
};

function dmIdFor(a: string, b: string) {
  return [a, b].sort().join('_');
}

@Injectable({ providedIn: 'root' })
export class DmService {
  private fs = inject(Firestore);
  private auth = inject(Auth);

  dmDocRef(dmId: string): DocumentReference<DM> {
    return doc(this.fs, `dms/${dmId}`) as DocumentReference<DM>;
  }
  messagesCol(dmId: string): CollectionReference<Message> {
    return collection(this.fs, `dms/${dmId}/messages`) as CollectionReference<Message>;
  }

  async getOrCreateDm(otherUid: string): Promise<string> {
    const me = this.auth.currentUser?.uid;
    if (!me) throw new Error('Not signed in');
    const id = dmIdFor(me, otherUid);
    const ref = this.dmDocRef(id);
    const snap = await getDoc(ref as any);
    if (!snap.exists()) {
      await setDoc(ref as any, {
        participants: [me, otherUid].sort(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      } as DM);
    }
    return id;
  }

  async send(dmId: string, text: string) {
    const uid = this.auth.currentUser?.uid;
    if (!uid) throw new Error('Not signed in');
    const msg: Message = { text, senderId: uid, createdAt: serverTimestamp() };
    await addDoc(this.messagesCol(dmId), msg as any);
    await setDoc(this.dmDocRef(dmId), {
      updatedAt: serverTimestamp(),
      lastMessage: text,
      lastSenderId: uid,
    } as Partial<DM>, { merge: true });
  }

  messages$(dmId: string): Observable<(Message & { id: string })[]> {
    const q = query(this.messagesCol(dmId), orderBy('createdAt', 'asc'), limit(50));
    return new Observable(sub => {
      const u = onSnapshot(q, s => sub.next(s.docs.map(d => ({ id: d.id, ...(d.data() as Message) })) ), sub.error);
      return () => u();
    });
  }

  myDms$(uid: string): Observable<(DM & { id: string })[]> {
    const col = collection(this.fs, 'dms') as CollectionReference<DM>;
    const q = query(col, where('participants', 'array-contains', uid), orderBy('updatedAt', 'desc'));
    return new Observable(sub => {
      const u = onSnapshot(q, s => sub.next(s.docs.map(d => ({ id: d.id, ...(d.data() as DM) })) ), sub.error);
      return () => u();
    });
  }
}
