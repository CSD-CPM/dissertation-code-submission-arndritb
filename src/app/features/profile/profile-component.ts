import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Auth, user } from '@angular/fire/auth';
import { ProfileService } from '../../data/profile.service';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import {
  GamificationService,
  UserBadge,
  UserStats,
} from '../../data/gamification.service';

@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [FormsModule, CommonModule, IonicModule],
  template: `
    <ion-header collapse="condense">
      <ion-toolbar class="profile-header">
        <ion-title class="page-title">Profile</ion-title>
        <ion-chip slot="end" color="primary" class="level-chip" *ngIf="stats()">
          <ion-icon name="trophy-outline" slot="start"></ion-icon>
          <ion-label>Lvl {{ stats()?.level }}</ion-label>
        </ion-chip>
      </ion-toolbar>
    </ion-header>

    <ion-content class="profile-content" fullscreen>
      <div class="content-wrapper">
        <ion-card class="profile-card fade-in">
          <ion-card-header class="profile-card-header">
            <div class="avatar-section">
              <ion-avatar class="profile-avatar">
                <img [src]="photo()" alt="Profile picture" />
              </ion-avatar>
              <div class="avatar-actions">
                <ion-button
                  fill="outline"
                  color="primary"
                  (click)="picker.click()"
                  class="avatar-button"
                >
                  <ion-icon name="camera-outline" slot="start"></ion-icon>
                  Change Avatar
                </ion-button>
                <input
                  #picker
                  type="file"
                  accept="image/*"
                  hidden
                  (change)="pick($event)"
                />
                @if (pct() >= 0) {
                  <ion-chip color="primary" class="upload-chip">
                    <ion-icon
                      name="cloud-upload-outline"
                      slot="start"
                    ></ion-icon>
                    <ion-label>{{ pct() }}%</ion-label>
                  </ion-chip>
                }
              </div>
            </div>
            <ion-card-title class="profile-title"
              >Profile Settings</ion-card-title
            >
            <ion-card-subtitle class="profile-subtitle"
              >Update your avatar and how teammates see you</ion-card-subtitle
            >
          </ion-card-header>

          <ion-card-content class="profile-card-content">
            <form (ngSubmit)="saveName()" class="profile-form">
              <ion-item lines="none" class="profile-input-item">
                <ion-label position="stacked" class="input-label"
                  >Display Name</ion-label
                >
                <ion-input
                  [(ngModel)]="name"
                  name="name"
                  placeholder="Enter your display name"
                  class="profile-input"
                  required
                >
                </ion-input>
              </ion-item>
              <ion-button type="submit" expand="block" class="save-button">
                <ion-icon name="save-outline" slot="start"></ion-icon>
                Save Changes
              </ion-button>
            </form>
          </ion-card-content>
        </ion-card>

        <ion-card class="progress-card fade-in">
          <ion-card-header class="progress-card-header">
            <ion-card-title class="progress-title"
              >Learning Progress</ion-card-title
            >
            <ion-card-subtitle class="progress-subtitle"
              >Track your level, XP, and streak</ion-card-subtitle
            >
          </ion-card-header>

          <ion-card-content class="progress-card-content">
            @if (stats()) {
              <div class="stats-grid">
                <div class="stat-item">
                  <ion-chip color="primary" class="stat-chip">
                    <ion-icon name="trophy-outline" slot="start"></ion-icon>
                    <ion-label>Level {{ stats()?.level }}</ion-label>
                  </ion-chip>
                </div>
                <div class="stat-item">
                  <ion-chip color="secondary" class="stat-chip">
                    <ion-icon name="star-outline" slot="start"></ion-icon>
                    <ion-label>{{ stats()?.xp }} XP</ion-label>
                  </ion-chip>
                </div>
                <div class="stat-item">
                  <ion-chip color="warning" class="stat-chip">
                    <ion-icon name="flame-outline" slot="start"></ion-icon>
                    <ion-label>{{ stats()?.streak }} Day Streak</ion-label>
                  </ion-chip>
                </div>
              </div>  
            } @else {
              <div class="no-stats">
                <ion-icon
                  name="stats-chart-outline"
                  class="no-stats-icon"
                ></ion-icon>
                <p class="no-stats-text">Sign in to see your progress</p>
                <ion-button
                  (click)="refreshStats()"
                  fill="outline"
                  color="primary"
                  class="refresh-button"
                >
                  <ion-icon name="refresh-outline" slot="start"></ion-icon>
                  Refresh Stats
                </ion-button>
              </div>
            }
          </ion-card-content>
        </ion-card>

        <ion-card class="badges-card fade-in">
          <ion-card-header class="badges-card-header">
            <ion-card-title class="badges-title">Achievements</ion-card-title>
            <ion-card-subtitle class="badges-subtitle"
              >Your badges and accomplishments</ion-card-subtitle
            >
          </ion-card-header>

          <ion-card-content class="badges-card-content">
            @if (badges().length) {
              <div class="badges-grid">
                @for (b of badges(); track b.id) {
                  <ion-chip color="success" class="badge-chip">
                    <ion-icon name="medal-outline" slot="start"></ion-icon>
                    <ion-label>{{ b.id }}</ion-label>
                  </ion-chip>
                }
              </div>
            } @else {
              <div class="no-badges">
                <ion-icon
                  name="trophy-outline"
                  class="no-badges-icon"
                ></ion-icon>
                <p class="no-badges-text">
                  No badges yet. Keep learning to earn achievements!
                </p>
              </div>
            }
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  `,
  styles: [
    `
         PROFILE COMPONENT STYLING

      .profile-header {
        --background: rgba(255, 255, 255, 0.95);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        box-shadow: var(--shadow-soft);
      }

      .page-title {
        font-weight: 700;
        color: var(--color-text);
        font-size: 1.5rem;
      }

      .level-chip {
        font-weight: 500;
        font-size: 0.75rem;

        ion-icon {
          font-size: 0.875rem;
          margin-inline-end: var(--app-spacing-xs);
        }
      }

          CONTENT LAYOUT

      .profile-content {
        --background: var(--color-background);
        --offset-top: 0;
        --offset-bottom: 0;
        --padding-top: 0;
        --padding-start: 0;
        --padding-end: 0;
      }

      .content-wrapper {
        max-width: var(--app-content-max-width);
        margin: 0 auto;
        padding: var(--app-spacing-lg);
        padding-top: var(--app-spacing-xs);
        display: flex;
        flex-direction: column;
        gap: var(--app-spacing-lg);
      }

          PROFILE CARD STYLING

      .profile-card {
        --background: #ffffff;
        border: 1px solid rgba(0, 0, 0, 0.05);
        border-radius: var(--app-border-radius-lg);
        box-shadow: var(--app-shadow);
        overflow: hidden;
      }

      .profile-card-header {
        text-align: center;
        padding: var(--app-spacing-2xl) var(--app-spacing-lg)
          var(--app-spacing-lg);
        background: linear-gradient(
          135deg,
          color-mix(in srgb, var(--color-primary) 10%, transparent),
          color-mix(in srgb, var(--color-secondary) 10%, transparent)
        );
      }

      .avatar-section {
        margin-bottom: var(--app-spacing-lg);
      }

      .profile-avatar {
        width: 120px;
        height: 120px;
        margin: 0 auto var(--app-spacing-lg);
        border: 4px solid rgba(255, 255, 255, 0.8);
        box-shadow: var(--shadow-large);

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
        }
      }

      .avatar-actions {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--app-spacing-md);
      }

      .avatar-button {
        --border-radius: var(--radius-lg);
        font-weight: 500;
        transition: all 0.2s ease;

        &:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-large);
        }

        ion-icon {
          margin-inline-end: var(--app-spacing-xs);
        }
      }

      .upload-chip {
        font-size: 0.875rem;
        font-weight: 500;

        ion-icon {
          font-size: 1rem;
          margin-inline-end: var(--app-spacing-xs);
        }
      }

      .profile-title {
        font-size: 1.75rem;
        font-weight: 700;
        color: var(--color-text);
        margin-bottom: var(--app-spacing-sm);
      }

      .profile-subtitle {
        font-size: 1rem;
        color: var(--color-text-muted);
        font-weight: 400;
        line-height: 1.5;
      }

      .profile-card-content {
        padding: var(--app-spacing-lg);
      }

      .profile-form {
        width: 100%;
      }

      .profile-input-item {
        --background: transparent;
        --padding-start: 0;
        --padding-end: 0;
        --min-height: auto;
        margin-bottom: var(--app-spacing-lg);
      }

      .input-label {
        font-weight: 600;
        color: var(--color-text);
        font-size: 0.875rem;
        margin-bottom: var(--app-spacing-sm);
      }

      .profile-input {
        --background: var(--color-surface);
        --border-color: var(--color-border);
        --border-radius: var(--radius-lg);
        --padding-start: var(--app-spacing-md);
        --padding-end: var(--app-spacing-md);
        --padding-top: var(--app-spacing-md);
        --padding-bottom: var(--app-spacing-md);
        font-size: 1rem;
        transition: all 0.3s ease;

        &:focus {
          --background: var(--color-surface);
          --border-color: var(--color-primary);
          box-shadow: 0 0 0 3px var(--color-focus);
        }
      }

      .save-button {
        --background: linear-gradient(
          135deg,
          var(--color-primary),
          var(--color-secondary)
        );
        --color: white;
        --border-radius: var(--radius-lg);
        --box-shadow: var(--shadow-large);
        font-weight: 600;
        font-size: 1rem;
        height: 56px;
        transition: all 0.3s ease;

        &:hover:not([disabled]) {
          transform: translateY(-2px);
          --box-shadow: var(--shadow-large);
        }

        ion-icon {
          margin-inline-end: var(--app-spacing-xs);
        }
      }


      .progress-card {
        --background: #ffffff;
        border: 1px solid rgba(0, 0, 0, 0.05);
        border-radius: var(--app-border-radius-lg);
        box-shadow: var(--app-shadow);
        overflow: hidden;
      }

      .progress-card-header {
        text-align: center;
        padding: var(--app-spacing-xl) var(--app-spacing-lg) var(--app-spacing-lg);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(245, 158, 11, 0.1));
      }

      .progress-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--ion-color-dark);
        margin-bottom: var(--app-spacing-sm);
      }

      .progress-subtitle {
        font-size: 0.875rem;
        color: var(--ion-color-medium);
        font-weight: 400;
      }

      .progress-card-content {
        padding: var(--app-spacing-lg);
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: var(--app-spacing-md);
        margin-bottom: var(--app-spacing-xl);
      }

      .stat-item {
        display: flex;
        justify-content: center;
      }

      .stat-chip {
        font-size: 0.875rem;
        font-weight: 600;
        padding: var(--app-spacing-sm) var(--app-spacing-md);
        
        ion-icon {
          font-size: 1rem;
          margin-inline-end: var(--app-spacing-xs);
        }
      }


      .xp-awards-section {
        margin-top: var(--app-spacing-xl);
        padding-top: var(--app-spacing-lg);
        border-top: 1px solid rgba(0, 0, 0, 0.05);
      }

      .xp-awards-title {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--ion-color-dark);
        margin: 0 0 var(--app-spacing-lg) 0;
        text-align: center;
      }

      .xp-buttons {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: var(--app-spacing-md);
      }

      .xp-button {
        --border-radius: var(--app-border-radius-sm);
        font-weight: 500;
        font-size: 0.875rem;
        transition: all 0.2s ease;
        
        &:hover {
          transform: translateY(-2px);
          box-shadow: var(--app-shadow-lg);
        }
        
        ion-icon {
          font-size: 1rem;
          margin-inline-end: var(--app-spacing-xs);
        }
      }


      .no-stats {
        text-align: center;
        padding: var(--app-spacing-2xl);
        color: var(--ion-color-medium);
      }

      .no-stats-icon {
        font-size: 3rem;
        color: var(--ion-color-medium);
        margin-bottom: var(--app-spacing-lg);
        opacity: 0.5;
      }

      .no-stats-text {
        font-size: 1rem;
        margin: 0 0 var(--app-spacing-lg) 0;
      }

      .refresh-button {
        --border-radius: var(--app-border-radius);
        font-weight: 500;
        
        ion-icon {
          margin-inline-end: var(--app-spacing-xs);
        }
      }


      .badges-card {
        --background: #ffffff;
        border: 1px solid rgba(0, 0, 0, 0.05);
        border-radius: var(--app-border-radius-lg);
        box-shadow: var(--app-shadow);
        overflow: hidden;
      }

      .badges-card-header {
        text-align: center;
        padding: var(--app-spacing-xl) var(--app-spacing-lg) var(--app-spacing-lg);
        background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(139, 92, 246, 0.1));
      }

      .badges-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--ion-color-dark);
        margin-bottom: var(--app-spacing-sm);
      }

      .badges-subtitle {
        font-size: 0.875rem;
        color: var(--ion-color-medium);
        font-weight: 400;
      }

      .badges-card-content {
        padding: var(--app-spacing-lg);
      }

      .badges-grid {
        display: flex;
        flex-wrap: wrap;
        gap: var(--app-spacing-md);
        justify-content: center;
      }

      .badge-chip {
        font-size: 0.875rem;
        font-weight: 500;
        
        ion-icon {
          font-size: 1rem;
          margin-inline-end: var(--app-spacing-xs);
        }
      }


      .no-badges {
        text-align: center;
        padding: var(--app-spacing-2xl);
        color: var(--ion-color-medium);
      }

      .no-badges-icon {
        font-size: 3rem;
        color: var(--ion-color-medium);
        margin-bottom: var(--app-spacing-lg);
        opacity: 0.5;
      }

      .no-badges-text {
        font-size: 1rem;
        margin: 0;
        line-height: 1.5;
      }


      @media (max-width: 768px) {
        .content-wrapper {
          padding: var(--app-spacing-md);
          gap: var(--app-spacing-lg);
        }
        
        .profile-card-header {
          padding: var(--app-spacing-xl) var(--app-spacing-md) var(--app-spacing-md);
        }
        
        .profile-avatar {
          width: 100px;
          height: 100px;
        }
        
        .stats-grid {
          grid-template-columns: 1fr;
        }
        
        .xp-buttons {
          grid-template-columns: 1fr;
        }
        
        .badges-grid {
          justify-content: flex-start;
        }
      }


      .ios {
        .profile-card, .progress-card, .badges-card {
          border-radius: 20px;
        }
        
        .profile-input {
          --border-radius: 12px;
        }
        
        .save-button {
          --border-radius: 16px;
        }
      }

      .md {
        .profile-card, .progress-card, .badges-card {
          border-radius: 16px;
        }
        
        .profile-input {
          --border-radius: 8px;
        }
        
        .save-button {
          --border-radius: 12px;
        }
      }


      @media (prefers-color-scheme: dark) {
        .profile-header {
          --background: rgba(31, 41, 55, 0.95);
        }
        
        .profile-card, .progress-card, .badges-card {
          --background: #374151;
          border-color: rgba(255, 255, 255, 0.1);
        }
        
        .profile-input {
          --background: rgba(55, 65, 81, 0.8);
          --color: var(--ion-color-light-contrast);
          
          &:focus {
            --background: rgba(55, 65, 81, 1);
            --border-color: #60a5fa;
          }
        }
        
        .xp-awards-section {
          border-top-color: rgba(255, 255, 255, 0.1);
        }
      }


      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(30px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .fade-in {
        animation: fadeInUp 0.6s ease-out forwards;
      }

      .profile-card {
        animation-delay: 0.1s;
      }
      .progress-card {
        animation-delay: 0.2s;
      }
      .badges-card {
        animation-delay: 0.3s;
      }
    `,
  ],
})
export class ProfileComponent {
  private auth = inject(Auth);
  private ps = inject(ProfileService);
  private gam = inject(GamificationService);

  name = '';
  photo = signal('');
  pct = signal(-1);

  stats = signal<(UserStats & { id: string }) | null>(null);
  badges = signal<({ id: string } & UserBadge)[]>([]);

  constructor() {
    user(this.auth).subscribe((u) => {
      if (u) {
        this.name = u.displayName ?? '';
        this.photo.set(u.photoURL ?? '');

        this.gam.stats$(u.uid).subscribe((s) => {
          console.log('Profile stats loaded:', s);
          this.stats.set(s);
        });
        this.gam.badges$(u.uid).subscribe((b) => {
          console.log('Profile badges loaded:', b);
          this.badges.set(b);
        });
      } else {
        this.name = '';
        this.photo.set('');
        this.stats.set(null);
        this.badges.set([]);
      }
    });
  }

  async saveName() {
    await this.ps.setDisplayName(this.name.trim());
  }

  async pick(ev: Event) {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.pct.set(0);
    const url = await this.ps.uploadAvatar(file, (p) => this.pct.set(p));
    this.photo.set(url);
    this.pct.set(-1);
    (ev.target as HTMLInputElement).value = '';
  }

  refreshStats() {
    const uid = this.auth.currentUser?.uid;
    if (uid) {
      console.log('Manually refreshing stats for user:', uid);
      this.gam.stats$(uid).subscribe((s) => {
        console.log('Refreshed stats:', s);
        this.stats.set(s);
      });
    }
  }

  async testAwardXp() {
    const uid = this.auth.currentUser?.uid;
    if (uid) {
      console.log('Testing XP award for user:', uid);
      await this.gam.awardXpManually(uid, 10, 'test_award');
      this.refreshStats();
    }
  }

  async awardXpForNote() {
    const uid = this.auth.currentUser?.uid;
    if (uid) {
      await this.gam.awardXpForNoteCreation(uid);
      this.refreshStats();
    }
  }

  async awardXpForTask() {
    const uid = this.auth.currentUser?.uid;
    if (uid) {
      await this.gam.awardXpForTaskCompletion(uid);
      this.refreshStats();
    }
  }

  async awardXpForGroup() {
    const uid = this.auth.currentUser?.uid;
    if (uid) {
      await this.gam.awardXpForGroupJoin(uid);
      this.refreshStats();
    }
  }
}
