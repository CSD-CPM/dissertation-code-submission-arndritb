import { inject, Injectable } from '@angular/core';
import { Auth, user } from '@angular/fire/auth';
import {
  Firestore,
  doc,
  onSnapshot,
  collection,
  query,
  orderBy,
  limit,
  setDoc,
  serverTimestamp,
  getDoc,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';

export type UserStats = {
  xp: number;
  level: number;
  streak: number;
  longestStreak: number;
  weeklyXp: number;
  notesCreated: number;
  tasksCompleted: number;
  groupsJoined: number;
  helpfulness: number;
};

export type UserBadge = {
  awardedAt: any;
  reason?: string;
};

@Injectable({ providedIn: 'root' })
export class GamificationService {
  #fs = inject(Firestore);
  #auth = inject(Auth);

  stats$(uid?: string): Observable<(UserStats & { id: string }) | null> {
    if (!uid) {
      console.log('GamificationService: No UID provided for stats');
      return new Observable((sub) => sub.next(null));
    }
    console.log('GamificationService: Loading stats for UID:', uid);
    const ref = doc(this.#fs, `users/${uid}/stats/main`);
    return new Observable((sub) => {
      const u = onSnapshot(
        ref,
        async (s) => {
          console.log(
            'GamificationService: Stats snapshot:',
            s.exists() ? s.data() : 'Document does not exist',
          );

          if (s.exists()) {
            sub.next({ id: s.id, ...(s.data() as any) });
          } else {
            console.log('GamificationService: Creating initial stats for user');
            try {
              await setDoc(ref, {
                xp: 0,
                level: 1,
                streak: 0,
                longestStreak: 0,
                weeklyXp: 0,
                notesCreated: 0,
                tasksCompleted: 0,
                groupsJoined: 0,
                helpfulness: 0,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              });
            } catch (error) {
              console.error(
                'GamificationService: Error creating initial stats:',
                error,
              );
              sub.next(null);
            }
          }
        },
        (error) => {
          console.error('GamificationService: Error loading stats:', error);
          sub.error(error);
        },
      );
      return () => u();
    });
  }

  myStats$(): Observable<(UserStats & { id: string }) | null> {
    return new Observable((sub) => {
      const u = user(this.#auth).subscribe((u0) => {
        const uid = (u0 as any)?.uid as string | undefined;
        if (!uid) {
          sub.next(null);
          return;
        }
        const stop = onSnapshot(
          doc(this.#fs, `users/${uid}/stats/main`),
          (s) => {
            sub.next(s.exists() ? { id: s.id, ...(s.data() as any) } : null);
          },
          sub.error,
        );
        return () => stop();
      });
      return () => u.unsubscribe();
    });
  }

  badges$(uid: string): Observable<({ id: string } & UserBadge)[]> {
    const col = collection(this.#fs, `users/${uid}/badges`);
    const q = query(col, orderBy('awardedAt', 'desc'), limit(50));
    return new Observable((sub) => {
      const u = onSnapshot(
        q,
        (s) =>
          sub.next(s.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))),
        sub.error,
      );
      return () => u();
    });
  }

  weekKey(date = new Date()): string {
    const d = new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
    );
    const day = d.getUTCDay() || 7;
    if (day !== 1) d.setUTCDate(d.getUTCDate() - (day - 1));
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  groupLeaderboard$(
    groupId: string,
    weekKey = this.weekKey(),
  ): Observable<Array<{ uid: string; xp: number } & { id: string }>> {
    const col = collection(
      this.#fs,
      `groups/${groupId}/leaderboards/${weekKey}/users`,
    );
    const q = query(col, orderBy('xp', 'desc'), limit(20));
    return new Observable((sub) => {
      const u = onSnapshot(
        q,
        (s) =>
          sub.next(s.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))),
        sub.error,
      );
      return () => u();
    });
  }

  async awardXpManually(uid: string, points: number, reason: string) {
    console.log(`Manually awarding ${points} XP to ${uid} for ${reason}`);
    const statsRef = doc(this.#fs, `users/${uid}/stats/main`);

    try {
      const statsSnap = await getDoc(statsRef);
      if (!statsSnap.exists()) {
        console.log('Stats document does not exist, creating it first');
        await setDoc(statsRef, {
          xp: points,
          level: 1,
          streak: 0,
          longestStreak: 0,
          weeklyXp: points,
          notesCreated: reason === 'note_create' ? 1 : 0,
          tasksCompleted: reason === 'task_complete' ? 1 : 0,
          groupsJoined: reason === 'group_join' ? 1 : 0,
          helpfulness: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const currentStats = statsSnap.data() as any;
        const newXp = (currentStats.xp || 0) + points;
        const newWeekly = (currentStats.weeklyXp || 0) + points;

        const updates: any = {
          xp: newXp,
          weeklyXp: newWeekly,
          level: Math.floor(newXp / 100) + 1,
          updatedAt: serverTimestamp(),
        };

        if (reason === 'note_create') {
          updates.notesCreated = (currentStats.notesCreated || 0) + 1;
        } else if (reason === 'task_complete') {
          updates.tasksCompleted = (currentStats.tasksCompleted || 0) + 1;
        } else if (reason === 'group_join') {
          updates.groupsJoined = (currentStats.groupsJoined || 0) + 1;
        } else if (reason === 'note_helpful') {
          updates.helpfulness = (currentStats.helpfulness || 0) + 1;
        }

        await setDoc(statsRef, updates, { merge: true });
      }

      console.log(`Successfully awarded ${points} XP to ${uid}`);
    } catch (error) {
      console.error('Error awarding XP manually:', error);
    }
  }

  async awardXpForNoteCreation(uid: string) {
    await this.awardXpManually(uid, 5, 'note_create');
  }

  async awardXpForTaskCompletion(uid: string, points: number = 5) {
    await this.awardXpManually(uid, points, 'task_complete');
  }

  async awardXpForGroupJoin(uid: string) {
    await this.awardXpManually(uid, 10, 'group_join');
  }

  async awardXpForHelpfulNote(uid: string) {
    await this.awardXpManually(uid, 2, 'note_helpful');
  }
}
