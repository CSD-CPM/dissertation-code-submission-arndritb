import { Component, CUSTOM_ELEMENTS_SCHEMA, OnDestroy, OnInit, effect, inject } from '@angular/core';
import { DmService } from '../../../data/dm.service';
import { Auth } from '@angular/fire/auth';
import { Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { getDatabase, onValue, ref } from '@angular/fire/database';
import { NavigationCommands } from '../../../authentication/constants/navigation';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-dm-list-component',
  standalone: true,
  imports: [
    CommonModule,
    IonicModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './dm-list-component.html',
  styleUrl: './dm-list-component.css'
})
export class DmListComponent implements OnDestroy, OnInit {
  private dm = inject(DmService);
  private auth = inject(Auth);
  private router = inject(Router);

  private db = getDatabase();
  private unsubMap = new Map<string, () => void>();
  status = new Map<string, 'online' | 'away' | 'offline'>();

  uid = this.auth.currentUser?.uid!;
  dms = toSignal(this.dm.myDms$(this.uid), {initialValue: [] as any[]});

  otherOf(participants: string[]) {
    return participants.find(p => p !== this.uid) ?? '(unknown)';
  }

  open(id: string) {
    this.router.navigate(NavigationCommands.dm(id) as any);
  }

  statusColor(participantId: string): string {
    const state = this.status.get(participantId);
    if (state === 'online') return 'success';
    if (state === 'away') return 'warning';
    return 'medium';
  }

  ngOnInit() {
    effect(() => {
    });
    (() => {
      for (const u of this.unsubMap.values()) u();
      this.unsubMap.clear();
      for (const d of this.dms()) {
        const other = this.otherOf(d.participants);
        if (!other || this.unsubMap.has(other)) continue;
        const r = ref(this.db, `status/${other}`);
        const off = onValue(r, snap => {
          const s = (snap.val()?.state as any) || 'offline';
          this.status.set(other, s);
        });
        this.unsubMap.set(other, off);
      }
    });
  }

  ngOnDestroy() {
    for (const u of this.unsubMap.values()) u();
  }
}


