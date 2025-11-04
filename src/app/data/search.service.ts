import { Injectable, inject } from '@angular/core';
import { Firestore, collection, query, where, orderBy, limit, onSnapshot } from '@angular/fire/firestore';
import { Observable, of } from 'rxjs';
import { tokensOf } from '../utils/tokens';

@Injectable({ providedIn: 'root' })
export class SearchService {
  private fs = inject(Firestore);

  messages$(groupId: string, term: string): Observable<any[]> {
    const tok = tokensOf(term, 1)[0];
    if (!tok) return of([]);
    const col = collection(this.fs, `groups/${groupId}/messages`);
    const qy = query(col, where('tokens', 'array-contains', tok), orderBy('createdAt', 'desc'), limit(50));
    return new Observable(sub => {
      const u = onSnapshot(qy, s => sub.next(s.docs.map(d => ({ id:d.id, ...(d.data() as any) }))), sub.error);
      return () => u();
    });
  }

  notes$(groupId: string, term: string): Observable<any[]> {
    const tok = tokensOf(term, 1)[0];
    if (!tok) return of([]);
    const col = collection(this.fs, `groups/${groupId}/notes`);
    const qy = query(col, where('tokens', 'array-contains', tok), orderBy('updatedAt', 'desc'), limit(50));
    return new Observable(sub => {
      const u = onSnapshot(qy, s => sub.next(s.docs.map(d => ({ id:d.id, ...(d.data() as any) }))), sub.error);
      return () => u();
    });
  }
}
