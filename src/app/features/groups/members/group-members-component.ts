import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { GroupService } from '../../../data/group.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { getDoc } from '@angular/fire/firestore';
import { FormsModule } from '@angular/forms';
import { GroupSectionNavComponent } from '../shared/group-section-nav.component';
import { UserCacheService } from '../../../data/user-cache.service';
import { Auth } from '@angular/fire/auth';
import { NavigationCommands } from '../../../authentication/constants/navigation';
import { ToastService } from '../../../ui/toast.service';
import { IonicModule } from '@ionic/angular';
import { GamificationService, UserStats } from '../../../data/gamification.service';

@Component({
  selector: 'app-group-members-component',
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    GroupSectionNavComponent
  ],
  templateUrl: './group-members-component.html',
  styleUrl: './group-members-component.css'
})
export class GroupMembersComponent {
  private route = inject(ActivatedRoute);
  private gs = inject(GroupService);
  private router = inject(Router);
  users = inject(UserCacheService);
  private auth = inject(Auth);
  private toast = inject(ToastService);
  private gam = inject(GamificationService);

  groupId = this.route.snapshot.paramMap.get('groupId')!;
  members = toSignal(this.gs.members$(this.groupId), { initialValue: [] as any[] });
  inviteCode: string | null = null;
  me = this.auth.currentUser?.uid!;
  
  memberStats = signal<Map<string, UserStats>>(new Map());

  constructor() { 
    this.loadCode();
    this.loadMemberStats();
  }

  private async loadCode() {
    const snap = await getDoc(this.gs.groupDoc(this.groupId));
    this.inviteCode = (snap.data() as any)?.inviteCode ?? null;
  }

  private loadMemberStats() {
    this.members().forEach(member => {
      this.gam.stats$(member.id).subscribe(stats => {
        if (stats) {
          const currentStats = this.memberStats();
          currentStats.set(member.id, stats);
          this.memberStats.set(new Map(currentStats));
        }
      });
    });
  }

  getMemberStats(memberId: string): UserStats | null {
    return this.memberStats().get(memberId) || null;
  }

  getLevel(xp: number): number {
    return Math.floor(xp / 100) + 1;
  }
  async regen() { await this.gs.regenInviteCode(this.groupId); await this.loadCode(); }

  copy(text: string) {
    if (!text) {
      return;
    }
    navigator.clipboard?.writeText(text).then(() => this.toast.show());
  }

  groupUrl() {
    return `${location.origin}/g/${this.groupId}`;
  }

  inviteUrl() {
    return this.inviteCode ? `${location.origin}/join/${this.inviteCode}` : '';
  }

  async changeRole(uid: string, role: 'owner'|'admin'|'member') {
    await this.gs.changeRole(this.groupId, uid, role);
  }
  async kick(uid: string) {
    if (!confirm('Remove this member?')) return;
    await this.gs.removeMember(this.groupId, uid);
  }
  async transfer(uid: string) {
    if (!confirm('Transfer ownership to this member?')) return;
    await this.gs.transferOwnership(this.groupId, uid);
  }
  async leave() {
    if (!confirm('Leave this group?')) return;
    await this.gs.leaveGroup(this.groupId);
    this.router.navigate(NavigationCommands.groups as any);
  }
}
