import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { GroupService } from '../data/group.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { NavigationCommands } from '../authentication/constants/navigation';
import { LoadingSpinnerComponent } from '../ui/loading-spinner.component';
import { IonicModule } from '@ionic/angular';
import { Auth } from '@angular/fire/auth';

@Component({
  selector: 'app-join-group',
  standalone: true,
  imports: [IonicModule, FormsModule, CommonModule, LoadingSpinnerComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './join-group.html',
  styleUrl: './join-group.css',
})
export class JoinGroup {
  private gs = inject(GroupService);
  private router = inject(Router);
  private auth = inject(Auth);
  groupId = '';
  code = '';
  err = '';
  loading = false;

  async join() {
    this.err = '';
    const id = this.groupId.trim();
    const code = this.code.trim();

    if (!id && !code) {
      this.err = 'Provide a group ID or invite code.';
      return;
    }

    console.log('Joining with code:', code, 'or ID:', id);

    this.loading = true;
    try {
      let joinedId: string;

      if (id) {
        console.log('Joining group by ID:', id);
        joinedId = await this.gs.joinGroup(id);
        console.log('Successfully joined group by ID:', joinedId);
      } else {
        console.log('Joining group by code:', code.toUpperCase());
        joinedId = await this.gs.joinByCode(code.toUpperCase());
        console.log('Successfully joined group by code:', joinedId);
      }

      const currentUserId = this.auth.currentUser?.uid;
      if (currentUserId) {
        const isMember = await this.gs.isMember(joinedId, currentUserId);
        console.log('Membership verified:', isMember);

        if (isMember) {
          await this.router.navigate(NavigationCommands.group(joinedId) as any);
        } else {
          this.err = 'Failed to verify group membership. Please try again.';
        }
      } else {
        this.err = 'User not authenticated.';
      }
    } catch (e: any) {
      console.error('Error joining group:', e);
      this.err = e.message ?? String(e);
    } finally {
      this.loading = false;
    }
  }

}
