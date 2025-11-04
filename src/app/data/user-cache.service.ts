import { Injectable, inject } from '@angular/core';
import { ProfileService, UserDoc } from './profile.service';

@Injectable({ providedIn: 'root' })
export class UserCacheService {
  private ps = inject(ProfileService);
  private cache = new Map<string, UserDoc>();

  ensure(uids: string[]) {
    for (const uid of uids) {
      if (this.cache.has(uid)) continue;
      this.ps.userDoc$(uid).subscribe(x => this.cache.set(uid, x || {} as any));
    }
  }
  name(uid: string) { return this.cache.get(uid)?.displayName || this.cache.get(uid)?.email || uid.slice(0,6); }
  photo(uid: string) { return this.cache.get(uid)?.photoURL || 'https:
}
