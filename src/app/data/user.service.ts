import { inject, Injectable } from '@angular/core';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';


export interface UserProfile {
  uid: string;
  displayName?: string;
  photoURL?: string;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  #fs = inject(Firestore);
  async getProfiles(uids: string[]): Promise<UserProfile[]> {
    if (!uids.length) return [];
    const usersRef = collection(this.#fs, 'users');
    const chunks: string[][] = [];
    for (let i = 0; i < uids.length; i += 10) chunks.push(uids.slice(i, i + 10));

    const results: UserProfile[] = [];
    for (const c of chunks) {
      const qy = query(usersRef, where('uid', 'in', c));
      const snap = await getDocs(qy);
      snap.forEach(d => results.push(d.data() as UserProfile));
    }
    return results;
  }
}
