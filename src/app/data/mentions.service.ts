import { Injectable, inject } from '@angular/core';
import {
  Firestore, collectionGroup, query, where, orderBy, limit, onSnapshot
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export type MentionHit = {
  id: string;
  text: string;
  senderId: string;
  createdAt: any;
  mentions?: string[];
  scope: 'group' | 'dm';
  threadId: string;
  path: string;
};

@Injectable({ providedIn: 'root' })
export class MentionsService {
  private fs = inject(Firestore);

  mentions$(myUid: string): Observable<MentionHit[]> {
    const cg = collectionGroup(this.fs, 'messages');
    const qy = query(
      cg,
      where('mentions', 'array-contains', myUid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    return new Observable(sub => {
      const u = onSnapshot(qy, snap => {
        const rows = snap.docs.map(d => {
          const parent = d.ref.parent.parent!;
          const [scope, threadId] = parent.path.split('/');
          const data = d.data() as any;
          return {
            id: d.id,
            text: data.text,
            senderId: data.senderId,
            createdAt: data.createdAt,
            mentions: data.mentions || [],
            scope: scope === 'groups' ? 'group' : 'dm',
            threadId,
            path: d.ref.path,
          } as MentionHit;
        });
        sub.next(rows);
      }, sub.error);
      return () => u();
    });
  }
}
