import { inject, Injectable } from '@angular/core';
import { Storage, ref, uploadBytesResumable, getDownloadURL, deleteObject } from '@angular/fire/storage';
import { Firestore, addDoc, collection, serverTimestamp, query, orderBy, onSnapshot, doc, setDoc } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { Observable } from 'rxjs';

export type StoredFile = {
  name: string;
  size: number;
  contentType: string | null;
  path: string;
  url: string;
  uploadedBy: string;
  createdAt: any;
};

@Injectable({ providedIn: 'root' })
export class FileService {
  private storage = inject(Storage);
  private fs = inject(Firestore);
  private auth = inject(Auth);

  uploadToGroup(groupId: string, file: File, onProgress?: (pct: number) => void): Promise<StoredFile> {
    const uid = this.auth.currentUser?.uid;
    if (!uid) return Promise.reject('Not signed in');

    const safeName = file.name.replace(/[^\w.\-]+/g, '_');
    const path = `groups/${groupId}/uploads/${Date.now()}_${safeName}`;
    const storageRef = ref(this.storage, path);
    const task = uploadBytesResumable(storageRef, file, { contentType: file.type || undefined });

    return new Promise((resolve, reject) => {
      task.on('state_changed',
        s => onProgress?.(Math.round((s.bytesTransferred / s.totalBytes) * 100)),
        reject,
        async () => {
          const url = await getDownloadURL(storageRef);
          const meta: StoredFile = {
            name: file.name,
            size: file.size,
            contentType: file.type || null,
            path,
            url,
            uploadedBy: uid!,
            createdAt: serverTimestamp() as any
          };
          await addDoc(collection(this.fs, `groups/${groupId}/files`), meta as any);
          resolve(meta);
        }
      );
    });
  }

  files$(groupId: string): Observable<(StoredFile & { id: string })[]> {
    const col = collection(this.fs, `groups/${groupId}/files`);
    const qy = query(col, orderBy('createdAt', 'desc'));
    return new Observable(sub => {
      const u = onSnapshot(qy, s => sub.next(s.docs.map(d => ({ id: d.id, ...(d.data() as any) }))), sub.error);
      return () => u();
    });
  }

  async delete(groupId: string, file: StoredFile & { id: string }) {
    await deleteObject(ref(this.storage, file.path));
    await setDoc(doc(this.fs, `groups/${groupId}/files/${file.id}`), { deleted: true }, { merge: true });
  }
}
