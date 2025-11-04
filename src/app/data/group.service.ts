import { inject, Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  collectionGroup,
  doc,
  addDoc,
  setDoc,
  serverTimestamp,
  query,
  where,
  orderBy,
  onSnapshot,
  CollectionReference,
  DocumentReference,
  limit,
  updateDoc,
  deleteDoc,
  writeBatch,
  getDoc,
} from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Observable } from 'rxjs';
import { StoredFile } from './file.service';
import { tokensOf } from '../utils/tokens';
import { GamificationService } from './gamification.service';

type Group = {
  name: string;
  createdBy: string;
  createdAt: any;
  updatedAt: any;
  memberIds: string[];
  lastMessage?: string;
  lastSenderId?: string;
  inviteCode?: any;
};

type GroupMsg = {
  text: string;
  senderId: string;
  createdAt: any;
};

@Injectable({ providedIn: 'root' })
export class GroupService {
  private fs = inject(Firestore);
  private auth = inject(Auth);
  private gamification = inject(GamificationService);


  groupsCol(): CollectionReference<Group> {
    return collection(this.fs, 'groups') as CollectionReference<Group>;
  }
  groupDoc(id: string): DocumentReference<Group> {
    return doc(this.fs, `groups/${id}`) as DocumentReference<Group>;
  }
  messagesCol(groupId: string): CollectionReference<GroupMsg> {
    return collection(
      this.fs,
      `groups/${groupId}/messages`,
    ) as CollectionReference<GroupMsg>;
  }

  public makeCode(len = 6) {
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from(
      { length: len },
      () => alphabet[Math.floor(Math.random() * alphabet.length)],
    ).join('');
  }

  async changeRole(
    groupId: string,
    uid: string,
    role: 'owner' | 'admin' | 'member',
  ) {
    await setDoc(
      doc(this.fs, `groups/${groupId}/members/${uid}`),
      { role },
      { merge: true },
    );
  }

  async removeMember(groupId: string, uid: string) {
    await deleteDoc(doc(this.fs, `groups/${groupId}/members/${uid}`));

    const groupRef = this.groupDoc(groupId);
    const groupSnap = await getDoc(groupRef);

    if (groupSnap.exists()) {
      const groupData = groupSnap.data() as Group;
      const memberIds = groupData.memberIds || [];
      const updatedMemberIds = memberIds.filter((id) => id !== uid);

      await updateDoc(groupRef, {
        memberIds: updatedMemberIds,
        updatedAt: serverTimestamp(),
      });
    }
  }

  async leaveGroup(groupId: string) {
    const uid = this.auth.currentUser!.uid;
    await this.removeMember(groupId, uid);
  }

  async transferOwnership(groupId: string, newOwnerUid: string) {
    const cur = this.auth.currentUser!.uid;
    await setDoc(
      doc(this.fs, `groups/${groupId}/members/${newOwnerUid}`),
      { role: 'owner' },
      { merge: true },
    );
    await setDoc(
      doc(this.fs, `groups/${groupId}/members/${cur}`),
      { role: 'admin' },
      { merge: true },
    );
    await updateDoc(this.groupDoc(groupId), { updatedAt: serverTimestamp() });
  }



  async createGroup(name: string): Promise<string> {
    const uid = this.auth.currentUser!.uid;
    const inviteCode = this.makeCode();
    const ref = await addDoc(this.groupsCol(), {
      name,
      createdBy: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      memberIds: [uid],
      inviteCode,
    });
    await setDoc(doc(this.fs, `groups/${ref.id}/members/${uid}`), {
      role: 'owner',
      joinedAt: serverTimestamp(),
      uid,
    });
    await setDoc(doc(this.fs, `groupCodes/${inviteCode}`), { groupId: ref.id });

    try {
      await this.gamification.awardXpForGroupJoin(uid);
      console.log(`Awarded XP for group creation to user ${uid}`);
    } catch (error) {
      console.error('Failed to award XP for group creation:', error);
    }

    return ref.id;
  }

  members$(
    groupId: string,
  ): Observable<
    { id: string; role: string; displayName?: string; email?: string }[]
  > {
    const col = collection(this.fs, `groups/${groupId}/members`);
    return new Observable((sub) => {
      const u = onSnapshot(
        col,
        (s) =>
          sub.next(s.docs.map((d) => ({ id: d.id, ...(d.data() as any) }))),
        sub.error,
      );
      return () => u();
    });
  }

  async regenInviteCode(groupId: string) {
    const newCode = this.makeCode();
    const groupRef = this.groupDoc(groupId);
    const snap = await getDoc(groupRef);
    const oldCode = (snap.data() as Group | undefined)?.inviteCode as
      | string
      | undefined;

    const batch = writeBatch(this.fs);
    batch.update(groupRef, {
      inviteCode: newCode,
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(this.fs, `groupCodes/${newCode}`), { groupId });
    if (oldCode) {
      batch.delete(doc(this.fs, `groupCodes/${oldCode}`));
    }
    await batch.commit();
  }

  async joinByCode(code: string): Promise<string> {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      throw new Error('Invalid code');
    }

    console.log(`Attempting to join group with code: ${normalized}`);

    try {
      const mappingSnap = await getDoc(
        doc(this.fs, `groupCodes/${normalized}`),
      );
      if (!mappingSnap.exists()) {
        throw new Error('Invalid or expired invite code');
      }

      const mappingData = mappingSnap.data() as { groupId: string };
      const groupId = mappingData.groupId;

      if (!groupId) {
        throw new Error('Invalid group mapping');
      }

      console.log(`Found group ID: ${groupId} for code: ${normalized}`);
      return await this.joinGroup(groupId);
    } catch (error) {
      console.error('Error joining group by code:', error);
      throw error;
    }
  }

  async sendFileMessage(groupId: string, meta: StoredFile) {
    const uid = this.auth.currentUser?.uid!;

    const batch = writeBatch(this.fs);
    const msgRef = doc(this.messagesCol(groupId));
    const tokens = tokensOf(meta.name, 10);
    batch.set(msgRef, {
      type: 'file',
      text: meta.name,
      senderId: uid,
      createdAt: serverTimestamp(),
      tokens,
      file: {
        name: meta.name,
        url: meta.url,
        path: meta.path,
        contentType: meta.contentType,
        size: meta.size,
      },
    } as any);

    const writerRef = doc(this.fs, `groups/${groupId}/writers/${uid}`);
    batch.set(writerRef, { lastWriteAt: serverTimestamp() }, { merge: true });

    batch.set(
      this.groupDoc(groupId),
      {
        updatedAt: serverTimestamp(),
        lastMessage: `[file] ${meta.name}`,
        lastSenderId: uid,
      } as any,
      { merge: true },
    );

    await batch.commit();
  }


  async joinGroup(groupId: string): Promise<string> {
    const uid = this.auth.currentUser!.uid;

    const groupRef = this.groupDoc(groupId);
    const groupSnap = await getDoc(groupRef);

    if (!groupSnap.exists()) {
      throw new Error('Group not found');
    }

    const groupData = groupSnap.data() as Group;
    const memberIds = groupData.memberIds || [];

    if (memberIds.includes(uid)) {
      console.log(`User ${uid} is already a member of group ${groupId}`);
      return groupId;
    }

    const batch = writeBatch(this.fs);

    const memberRef = doc(this.fs, `groups/${groupId}/members/${uid}`);
    batch.set(
      memberRef,
      {
        role: 'member',
        joinedAt: serverTimestamp(),
        uid,
      },
      { merge: true },
    );

    const updatedMemberIds = [...memberIds, uid];
    batch.update(groupRef, {
      memberIds: updatedMemberIds,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();

    try {
      await this.gamification.awardXpForGroupJoin(uid);
      console.log(`Awarded XP for group join to user ${uid}`);
    } catch (error) {
      console.error('Failed to award XP for group join:', error);
    }

    console.log(`Successfully joined user ${uid} to group ${groupId}`);
    return groupId;
  }
  async isMember(groupId: string, uid: string): Promise<boolean> {
    try {
      const groupRef = this.groupDoc(groupId);
      const groupSnap = await getDoc(groupRef);

      if (!groupSnap.exists()) {
        return false;
      }

      const groupData = groupSnap.data() as Group;
      return (groupData.memberIds || []).includes(uid);
    } catch (error) {
      console.error('Error checking membership:', error);
      return false;
    }
  }

  myGroups$(uid: string): Observable<(Group & { id: string })[]> {
    console.log('🔍 myGroups$ called with uid:', uid);

    const groupsQuery = query(
      this.groupsCol(),
      where('memberIds', 'array-contains', uid),
    );

    console.log('🔍 Query constructed:', groupsQuery);

    return new Observable((sub) => {
      let isUnsubscribed = false;

      const unsub = onSnapshot(
        groupsQuery,
        (snapshot) => {
          if (isUnsubscribed) return;

          console.log('📋 Found', snapshot.docs.length, 'groups for uid:', uid);

          const groups = snapshot.docs.map((doc) => {
            const groupData = {
              id: doc.id,
              ...(doc.data() as Group),
            };

            console.log('✅ Group found:', {
              id: groupData.id,
              name: groupData.name,
              memberIds: groupData.memberIds,
              createdBy: groupData.createdBy,
            });

            return groupData;
          });

          console.log('🎯 Final groups result:', groups.length, 'groups');
          groups.forEach((group, index) => {
            console.log(`  Group ${index + 1}:`, {
              id: group.id,
              name: group.name,
              memberCount: group.memberIds?.length || 0,
            });
          });

          if (!isUnsubscribed) {
            sub.next(groups);
          }
        },
        (error) => {
          console.error('❌ Firestore error in myGroups$:', error);
          console.error('❌ Error code:', error.code);
          console.error('❌ Error message:', error.message);
          if (!isUnsubscribed) {
            sub.error(error);
          }
        },
      );

      return () => {
        isUnsubscribed = true;
        unsub();
      };
    });
  }

  messages$(groupId: string): Observable<(GroupMsg & { id: string })[]> {
    const q = query(
      this.messagesCol(groupId),
      orderBy('createdAt', 'asc'),
      limit(200),
    );
    return new Observable((sub) => {
      const u = onSnapshot(
        q,
        (s) =>
          sub.next(
            s.docs.map((d) => ({ id: d.id, ...(d.data() as GroupMsg) })),
          ),
        sub.error,
      );
      return () => u();
    });
  }



  async sendMessage(groupId: string, text: string, mentions: string[] = []) {
    const uid = this.auth.currentUser!.uid;
    if (text.length > 2000) {
      throw new Error('Message is too long');
    }
    const tokens = tokensOf(text, 10);

    const batch = writeBatch(this.fs);
    const msgRef = doc(this.messagesCol(groupId));
    batch.set(msgRef, {
      text,
      senderId: uid,
      createdAt: serverTimestamp(),
      mentions,
      tokens,
    } as any);

    const writerRef = doc(this.fs, `groups/${groupId}/writers/${uid}`);
    batch.set(writerRef, { lastWriteAt: serverTimestamp() }, { merge: true });

    batch.set(
      this.groupDoc(groupId),
      {
        updatedAt: serverTimestamp(),
        lastMessage: text,
        lastSenderId: uid,
      } as any,
      { merge: true },
    );

    await batch.commit();
  }

  reads$(
    groupId: string,
  ): Observable<{ uid: string; lastMsgId: string; lastSeenAt: any }[]> {
    const col = collection(this.fs, `groups/${groupId}/reads`);
    return new Observable((sub) => {
      const u = onSnapshot(
        col,
        (s) => {
          sub.next(s.docs.map((d) => ({ uid: d.id, ...(d.data() as any) })));
        },
        sub.error,
      );
      return () => u();
    });
  }

  async setLastSeen(groupId: string, lastMsgId: string, lastSeenAt: any) {
    const uid = this.auth.currentUser?.uid!;
    const ref = doc(this.fs, `groups/${groupId}/reads/${uid}`);
    await setDoc(ref, { lastMsgId, lastSeenAt }, { merge: true });
  }
}
