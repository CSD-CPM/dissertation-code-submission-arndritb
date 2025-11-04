import { inject, Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  serverTimestamp,
  orderBy,
  query,
  onSnapshot,
  DocumentReference,
  doc,
  updateDoc,
  getDoc,
} from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { arrayUnion, arrayRemove, Timestamp } from 'firebase/firestore';
import { GamificationService } from './gamification.service';
import { GroupService } from './group.service';
import { UserCacheService } from './user-cache.service';

export type Task = {
  title: string;
  description?: string;
  status: 'todo' | 'doing' | 'done';
  assignees: string[];
  dueAt?: any | null;
  points: number;
  createdBy: string;
  createdAt: any;
  updatedAt: any;
};

@Injectable({ providedIn: 'root' })
export class TaskService {
  private fs = inject(Firestore);
  private auth = inject(Auth);
  private gamification = inject(GamificationService);
  private groupService = inject(GroupService);
  private userCache = inject(UserCacheService);

  tasks$(groupId: string): Observable<(Task & { id: string })[]> {
    const col = collection(this.fs, `groups/${groupId}/tasks`);
    const q = query(col, orderBy('createdAt', 'asc'));
    return new Observable((sub) => {
      const u = onSnapshot(
        q,
        (s) =>
          sub.next(s.docs.map((d) => ({ id: d.id, ...(d.data() as Task) }))),
        sub.error,
      );
      return () => u();
    });
  }

  async create(
    groupId: string,
    title: string,
    assignees: string[] = [],
    points = 5,
    dueAt?: any,
  ) {
    const uid = this.auth.currentUser?.uid;
    if (!uid) throw new Error('Not signed in');
    const col = collection(this.fs, `groups/${groupId}/tasks`);
    const normalizedDueAt = this.normalizeDueAt(dueAt ?? null);
    const docRef = await addDoc(col, {
      title,
      status: 'todo',
      assignees,
      dueAt: normalizedDueAt,
      points,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    } as Task);

    if (assignees.length > 0) {
      for (const assigneeId of assignees) {
        if (assigneeId !== uid) {
          try {
            await this.createTaskAssignmentMention(
              groupId,
              docRef.id,
              assigneeId,
            );
          } catch (error) {
            console.error(
              `Failed to create task creation mention for user ${assigneeId}:`,
              error,
            );
          }
        }
      }
    }

    return docRef.id;
  }

  async setStatus(groupId: string, taskId: string, status: Task['status']) {
    const ref = doc(
      this.fs,
      `groups/${groupId}/tasks/${taskId}`,
    ) as DocumentReference<Task>;
    await updateDoc(ref, {
      status,
      updatedAt: serverTimestamp(),
    } as Partial<Task>);

    if (status === 'done') {
      const uid = this.auth.currentUser?.uid;
      if (uid) {
        try {
          const taskSnap = await getDoc(ref);
          if (taskSnap.exists()) {
            const task = taskSnap.data() as Task;
            const points = task.points || 5;
            await this.gamification.awardXpForTaskCompletion(uid, points);
            console.log(
              `Awarded ${points} XP for task completion to user ${uid}`,
            );

            await this.createTaskCompletionMention(groupId, taskId, uid);
          }
        } catch (error) {
          console.error('Failed to award XP for task completion:', error);
        }
      }
    }
  }

  async assign(groupId: string, taskId: string, uid: string) {
    const ref = doc(
      this.fs,
      `groups/${groupId}/tasks/${taskId}`,
    ) as DocumentReference<Task>;
    await updateDoc(ref, {
      assignees: arrayUnion(uid),
      updatedAt: serverTimestamp(),
    } as unknown as Partial<Task>);

    try {
      await this.createTaskAssignmentMention(groupId, taskId, uid);
    } catch (error) {
      console.error('Failed to create task assignment mention:', error);
    }
  }
  async assignMultiple(groupId: string, taskId: string, userIds: string[]) {
    if (userIds.length === 0) return;

    const ref = doc(
      this.fs,
      `groups/${groupId}/tasks/${taskId}`,
    ) as DocumentReference<Task>;

    const updates: any = { updatedAt: serverTimestamp() };
    for (const uid of userIds) {
      updates.assignees = arrayUnion(uid);
    }

    await updateDoc(ref, updates as unknown as Partial<Task>);

    for (const uid of userIds) {
      try {
        await this.createTaskAssignmentMention(groupId, taskId, uid);
      } catch (error) {
        console.error(
          `Failed to create task assignment mention for user ${uid}:`,
          error,
        );
      }
    }
  }

  async unassign(groupId: string, taskId: string, uid: string) {
    const ref = doc(
      this.fs,
      `groups/${groupId}/tasks/${taskId}`,
    ) as DocumentReference<Task>;
    await updateDoc(ref, {
      assignees: arrayRemove(uid),
      updatedAt: serverTimestamp(),
    } as unknown as Partial<Task>);
  }

  async setDueDate(groupId: string, taskId: string, dueAt: any | null) {
    const ref = doc(
      this.fs,
      `groups/${groupId}/tasks/${taskId}`,
    ) as DocumentReference<Task>;
    await updateDoc(ref, {
      dueAt: this.normalizeDueAt(dueAt),
      updatedAt: serverTimestamp(),
    } as Partial<Task>);
  }

  async clearDueDate(groupId: string, taskId: string) {
    await this.setDueDate(groupId, taskId, null);
  }

  private normalizeDueAt(dueAt: any | null): any | null {
    if (dueAt == null) return null;
    if (typeof dueAt === 'object' && typeof dueAt.toDate === 'function')
      return dueAt;
    if (dueAt instanceof Date) return Timestamp.fromDate(dueAt);
    if (typeof dueAt === 'number') return Timestamp.fromMillis(dueAt);
    const parsed = new Date(dueAt);
    return Number.isNaN(parsed.getTime()) ? null : Timestamp.fromDate(parsed);
  }
  private async createTaskAssignmentMention(
    groupId: string,
    taskId: string,
    assignedUserId: string,
  ) {
    const currentUserId = this.auth.currentUser?.uid;
    if (!currentUserId || currentUserId === assignedUserId) {
      return;
    }

    const taskRef = doc(this.fs, `groups/${groupId}/tasks/${taskId}`);
    const taskSnap = await getDoc(taskRef);
    if (!taskSnap.exists()) return;

    const task = taskSnap.data() as Task;
    const assignerName = this.userCache.name(currentUserId);
    const taskTitle = task.title;

    const mentionText = `@${this.userCache.name(assignedUserId)} You've been assigned to the task: "${taskTitle}"`;

    try {
      await this.groupService.sendMessage(groupId, mentionText, [
        assignedUserId,
      ]);
      console.log(`Created task assignment mention for user ${assignedUserId}`);
    } catch (error) {
      console.error('Failed to send task assignment mention:', error);
    }
  }
  private async createTaskCompletionMention(
    groupId: string,
    taskId: string,
    completedByUserId: string,
  ) {
    const taskRef = doc(this.fs, `groups/${groupId}/tasks/${taskId}`);
    const taskSnap = await getDoc(taskRef);
    if (!taskSnap.exists()) return;

    const task = taskSnap.data() as Task;
    const taskTitle = task.title;
    const assignees = task.assignees || [];

    const mentionTargets = assignees.filter((uid) => uid !== completedByUserId);
    if (mentionTargets.length === 0) return;

    const completedByName = this.userCache.name(completedByUserId);
    const mentionText = `Task "${taskTitle}" has been completed by ${completedByName}! 🎉`;

    try {
      await this.groupService.sendMessage(groupId, mentionText, mentionTargets);
      console.log(
        `Created task completion mention for users: ${mentionTargets.join(', ')}`,
      );
    } catch (error) {
      console.error('Failed to send task completion mention:', error);
    }
  }
}
