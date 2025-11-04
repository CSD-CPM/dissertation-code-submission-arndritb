import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { GamificationService } from '../../../data/gamification.service';
import { UserCacheService } from '../../../data/user-cache.service';
import { Auth } from '@angular/fire/auth';
import { GroupSectionNavComponent } from '../shared/group-section-nav.component';

@Component({
  selector: 'app-group-leaderboard',
  standalone: true,
  imports: [CommonModule, IonicModule, GroupSectionNavComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <ion-header collapse="condense">
      <ion-toolbar class="leaderboard-header">
        <ion-title class="page-title">Leaderboard</ion-title>
        <ion-chip slot="end" color="primary" class="timeframe-chip">
          <ion-icon name="calendar-outline" slot="start"></ion-icon>
          <ion-label>{{ currentTimeframe() }}</ion-label>
        </ion-chip>
      </ion-toolbar>
    </ion-header>

    <ion-content class="leaderboard-content" fullscreen>
      <div class="content-wrapper">
        <div class="leaderboard-nav-section">
          <app-group-section-nav [groupId]="groupId"></app-group-section-nav>
        </div>

        <ion-card class="timeframe-card">
          <ion-card-content class="timeframe-content">
            <div class="timeframe-buttons">
              <ion-button
                (click)="setTimeframe('week')"
                [fill]="timeframe() === 'week' ? 'solid' : 'outline'"
                color="primary"
                class="timeframe-button"
              >
                <ion-icon name="calendar-outline" slot="start"></ion-icon>
              </ion-button>
              <ion-button
                (click)="setTimeframe('month')"
                [fill]="timeframe() === 'month' ? 'solid' : 'outline'"
                color="secondary"
                class="timeframe-button"
              >
                <ion-icon
                  name="calendar-number-outline"
                  slot="start"
                ></ion-icon>
              </ion-button>
            </div>
          </ion-card-content>
        </ion-card>

        @if (rows().length >= 3) {
          <ion-card class="podium-card">
            <ion-card-header class="podium-header">
              <ion-card-title class="podium-title"
                >Top Performers</ion-card-title
              >
              <ion-card-subtitle class="podium-subtitle"
                >Leading the way this {{ timeframe() }}</ion-card-subtitle
              >
            </ion-card-header>
            <ion-card-content class="podium-content">
              <div class="podium-container">
                <div class="podium-item second-place">
                  <div class="podium-avatar">
                    <ion-avatar class="member-avatar">
                      <img
                        [src]="users.photo(rows()[1].uid)"
                        [alt]="displayName(rows()[1].uid)"
                      />
                    </ion-avatar>
                    <div class="podium-rank">2</div>
                  </div>
                  <div class="podium-info">
                    <h3 class="podium-name">
                      {{ displayName(rows()[1].uid) }}
                    </h3>
                    <div class="podium-xp">{{ rows()[1].xp }} XP</div>
                  </div>
                </div>

                <div class="podium-item first-place">
                  <div class="podium-avatar">
                    <ion-avatar class="member-avatar">
                      <img
                        [src]="users.photo(rows()[0].uid)"
                        [alt]="displayName(rows()[0].uid)"
                      />
                    </ion-avatar>
                    <div class="podium-rank">1</div>
                    <ion-icon name="trophy" class="crown-icon"></ion-icon>
                  </div>
                  <div class="podium-info">
                    <h3 class="podium-name">
                      {{ displayName(rows()[0].uid) }}
                    </h3>
                    <div class="podium-xp">{{ rows()[0].xp }} XP</div>
                  </div>
                </div>

                <div class="podium-item third-place">
                  <div class="podium-avatar">
                    <ion-avatar class="member-avatar">
                      <img
                        [src]="users.photo(rows()[2].uid)"
                        [alt]="displayName(rows()[2].uid)"
                      />
                    </ion-avatar>
                    <div class="podium-rank">3</div>
                  </div>
                  <div class="podium-info">
                    <h3 class="podium-name">
                      {{ displayName(rows()[2].uid) }}
                    </h3>
                    <div class="podium-xp">{{ rows()[2].xp }} XP</div>
                  </div>
                </div>
              </div>
            </ion-card-content>
          </ion-card>
        }

        <ion-card class="leaderboard-card">
          <ion-card-header class="leaderboard-header">
            <ion-card-title class="leaderboard-title"
              >Full Rankings</ion-card-title
            >
            <ion-card-subtitle class="leaderboard-subtitle"
              >{{ rows().length }} members participating</ion-card-subtitle
            >
          </ion-card-header>
          <ion-card-content class="leaderboard-content">
            @if (rows().length) {
              <ion-list lines="none" class="leaderboard-list">
                @for (row of rows(); track row.uid; let i = $index) {
                  <ion-item
                    class="leaderboard-item"
                    [class.current-user]="row.uid === currentUserId()"
                  >
                    <div class="rank-container" slot="start">
                      @if (i < 3) {
                        <div class="rank-medal" [class]="'medal-' + (i + 1)">
                          <ion-icon [name]="getRankIcon(i + 1)"></ion-icon>
                        </div>
                      } @else {
                        <div class="rank-number">{{ i + 1 }}</div>
                      }
                    </div>

                    <ion-avatar slot="start" class="member-avatar-small">
                      <img
                        [src]="users.photo(row.uid)"
                        [alt]="displayName(row.uid)"
                      />
                    </ion-avatar>

                    <ion-label class="member-info">
                      <h3 class="member-name">{{ displayName(row.uid) }}</h3>
                      <p class="member-level">Level {{ getLevel(row.xp) }}</p>
                    </ion-label>

                    <div class="xp-container" slot="end">
                      <div class="xp-amount">{{ row.xp }} XP</div>
                      @if (i > 0 && rows()[i - 1]) {
                        <div
                          class="xp-difference"
                          [class.positive]="row.xp > rows()[i - 1].xp"
                        >
                          {{ getXpDifference(row.xp, rows()[i - 1].xp) }}
                        </div>
                      }
                    </div>
                  </ion-item>
                }
              </ion-list>
            } @else {
              <div class="empty-leaderboard">
                <ion-icon name="trophy-outline" class="empty-icon"></ion-icon>
                <h3 class="empty-title">No activity yet</h3>
                <p class="empty-subtitle">
                  Start collaborating to see the leaderboard!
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

      .leaderboard-header {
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

      .timeframe-chip {
        font-weight: 500;
        font-size: 0.75rem;

        ion-icon {
          font-size: 0.875rem;
          margin-inline-end: var(--app-spacing-xs);
        }
      }


      .leaderboard-content {
        --background: var(--color-background);
        --offset-top: 0;
        --offset-bottom: 0;
        --padding-top: 0;
      }

      .leaderboard-nav-section {
        margin-bottom: var(--app-spacing-lg);
      }

      .content-wrapper {
        max-width: var(--app-content-max-width);
        margin: 0 auto;
        padding: var(--app-spacing-lg);
        padding-top: var(--app-spacing-sm);
        display: flex;
        flex-direction: column;
        gap: var(--app-spacing-xl);
      }


      .timeframe-card {
        --background: #ffffff;
        border: 1px solid rgba(0, 0, 0, 0.05);
        border-radius: var(--app-border-radius-lg);
        box-shadow: var(--app-shadow);
      }

      .timeframe-content {
        padding: var(--app-spacing-md);
      }

      .timeframe-buttons {
        display: flex;
        gap: var(--app-spacing-sm);
        justify-content: center;
      }

      .timeframe-button {
        --border-radius: var(--app-border-radius);
        font-weight: 500;
        flex: 1;
        max-width: 150px;

        ion-icon {
          margin-inline-end: var(--app-spacing-xs);
        }
      }


      .podium-card {
        --background: #ffffff;
        border: 1px solid rgba(0, 0, 0, 0.05);
        border-radius: var(--app-border-radius-lg);
        box-shadow: var(--app-shadow);
        overflow: hidden;
      }

      .podium-header {
        text-align: center;
        padding: var(--app-spacing-xl) var(--app-spacing-lg)
          var(--app-spacing-lg);
        background: linear-gradient(
          135deg,
          rgba(16, 185, 129, 0.1),
          rgba(245, 158, 11, 0.1)
        );
      }

      .podium-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--ion-color-dark);
        margin-bottom: var(--app-spacing-sm);
      }

      .podium-subtitle {
        font-size: 0.875rem;
        color: var(--ion-color-medium);
        font-weight: 400;
      }

      .podium-content {
        padding: var(--app-spacing-lg);
      }

      .podium-container {
        display: flex;
        align-items: end;
        justify-content: center;
        gap: var(--app-spacing-md);
        min-height: 200px;
      }

      .podium-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        position: relative;
      }

      .first-place {
        order: 2;
      }

      .second-place {
        order: 1;
      }

      .third-place {
        order: 3;
      }

      .podium-avatar {
        position: relative;
        margin-bottom: var(--app-spacing-md);
      }

      .member-avatar {
        width: 80px;
        height: 80px;
        border: 4px solid rgba(255, 255, 255, 0.8);
        box-shadow: var(--shadow-large);
      }

      .first-place .member-avatar {
        width: 100px;
        height: 100px;
        border-color: #ffd700;
      }

      .second-place .member-avatar {
        border-color: #c0c0c0;
      }

      .third-place .member-avatar {
        border-color: #cd7f32;
      }

      .podium-rank {
        position: absolute;
        top: -8px;
        right: -8px;
        background: var(--ion-color-primary);
        color: white;
        border-radius: 50%;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 0.75rem;
      }

      .first-place .podium-rank {
        background: #ffd700;
        color: #333;
      }

      .second-place .podium-rank {
        background: #c0c0c0;
        color: #333;
      }

      .third-place .podium-rank {
        background: #cd7f32;
        color: white;
      }

      .crown-icon {
        position: absolute;
        top: -12px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 1.5rem;
        color: #ffd700;
      }

      .podium-info {
        text-align: center;
      }

      .podium-name {
        font-size: 1rem;
        font-weight: 600;
        color: var(--ion-color-dark);
        margin: 0 0 var(--app-spacing-xs) 0;
      }

      .podium-xp {
        font-size: 0.875rem;
        font-weight: 500;
        color: var(--ion-color-primary);
      }


      .leaderboard-card {
        --background: #ffffff;
        border: 1px solid rgba(0, 0, 0, 0.05);
        border-radius: var(--app-border-radius-lg);
        box-shadow: var(--app-shadow);
        overflow: hidden;
      }

      .leaderboard-header {
        text-align: center;
        padding: var(--app-spacing-xl) var(--app-spacing-lg)
          var(--app-spacing-lg);
        background: linear-gradient(
          135deg,
          rgba(139, 92, 246, 0.1),
          rgba(16, 185, 129, 0.1)
        );
      }

      .leaderboard-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--ion-color-dark);
        margin-bottom: var(--app-spacing-sm);
      }

      .leaderboard-subtitle {
        font-size: 0.875rem;
        color: var(--ion-color-medium);
        font-weight: 400;
      }

      .leaderboard-content {
        padding: 0;
      }

      .leaderboard-list {
        padding: 0;
      }

      .leaderboard-item {
        --padding-start: var(--app-spacing-lg);
        --padding-end: var(--app-spacing-lg);
        --padding-top: var(--app-spacing-md);
        --padding-bottom: var(--app-spacing-md);
        border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        transition: all 0.2s ease;
      }

      .leaderboard-item:last-child {
        border-bottom: none;
      }

      .leaderboard-item.current-user {
        --background: rgba(139, 92, 246, 0.05);
        border-left: 4px solid var(--ion-color-primary);
      }

      .rank-container {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
      }

      .rank-medal {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .medal-1 {
        background: linear-gradient(135deg, #ffd700, #ffed4e);
        color: #333;
      }

      .medal-2 {
        background: linear-gradient(135deg, #c0c0c0, #e5e5e5);
        color: #333;
      }

      .medal-3 {
        background: linear-gradient(135deg, #cd7f32, #daa520);
        color: white;
      }

      .rank-number {
        font-size: 1.125rem;
        font-weight: 700;
        color: var(--ion-color-medium);
      }

      .member-avatar-small {
        width: 40px;
        height: 40px;
        margin-inline-end: var(--app-spacing-md);
      }

      .member-info {
        flex: 1;
      }

      .member-name {
        font-size: 1rem;
        font-weight: 600;
        color: var(--ion-color-dark);
        margin: 0 0 var(--app-spacing-xs) 0;
      }

      .member-level {
        font-size: 0.875rem;
        color: var(--ion-color-medium);
        margin: 0;
      }

      .xp-container {
        text-align: right;
      }

      .xp-amount {
        font-size: 1rem;
        font-weight: 700;
        color: var(--ion-color-primary);
        margin-bottom: var(--app-spacing-xs);
      }

      .xp-difference {
        font-size: 0.75rem;
        font-weight: 500;
        color: var(--ion-color-medium);
      }

      .xp-difference.positive {
        color: var(--ion-color-success);
      }


      .empty-leaderboard {
        text-align: center;
        padding: var(--app-spacing-2xl);
        color: var(--ion-color-medium);
      }

      .empty-icon {
        font-size: 3rem;
        color: var(--ion-color-medium);
        margin-bottom: var(--app-spacing-lg);
        opacity: 0.5;
      }

      .empty-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--ion-color-dark);
        margin: 0 0 var(--app-spacing-sm) 0;
      }

      .empty-subtitle {
        font-size: 1rem;
        margin: 0;
        line-height: 1.5;
      }


      @media (max-width: 768px) {
        .content-wrapper {
          padding: var(--app-spacing-md);
          gap: var(--app-spacing-lg);
        }

        .podium-container {
          gap: var(--app-spacing-sm);
          min-height: 160px;
        }

        .member-avatar {
          width: 60px;
          height: 60px;
        }

        .first-place .member-avatar {
          width: 80px;
          height: 80px;
        }

        .timeframe-buttons {
          flex-direction: column;
        }

        .timeframe-button {
          max-width: none;
        }
      }


      @media (prefers-color-scheme: dark) {
        .leaderboard-header {
          --background: rgba(31, 41, 55, 0.95);
        }

        .timeframe-card,
        .podium-card,
        .leaderboard-card {
          --background: #374151;
          border-color: rgba(255, 255, 255, 0.1);
        }

        .leaderboard-item {
          border-bottom-color: rgba(255, 255, 255, 0.1);
        }

        .leaderboard-item.current-user {
          --background: rgba(139, 92, 246, 0.1);
        }
      }
    `,
  ],
})
export class GroupLeaderboardComponent {
  private route = inject(ActivatedRoute);
  private gam = inject(GamificationService);
  users = inject(UserCacheService);
  private auth = inject(Auth);

  groupId = this.route.snapshot.paramMap.get('groupId')!;
  rows = signal<Array<{ id: string; uid: string; xp: number }>>([]);
  timeframe = signal<'week' | 'month'>('week');

  constructor() {
    this.loadLeaderboard(this.groupId);
  }

  private loadLeaderboard(groupId: string) {
    const weekKey = this.gam.weekKey();
    this.gam.groupLeaderboard$(groupId, weekKey).subscribe((list) => {
      this.rows.set(list as any);
      this.users.ensure(list.map((x) => x.uid));
    });
  }

  setTimeframe(timeframe: 'week' | 'month') {
    this.timeframe.set(timeframe);
    const groupId = this.route.snapshot.paramMap.get('groupId')!;
    this.loadLeaderboard(groupId);
  }

  currentTimeframe(): string {
    return this.timeframe() === 'week' ? 'This Week' : 'This Month';
  }

  currentUserId(): string | null {
    return this.auth.currentUser?.uid || null;
  }

  displayName(uid: string) {
    return this.users.name(uid);
  }

  getLevel(xp: number): number {
    return Math.floor(xp / 100) + 1;
  }

  getRankIcon(rank: number): string {
    switch (rank) {
      case 1:
        return 'trophy';
      case 2:
        return 'medal';
      case 3:
        return 'ribbon';
      default:
        return 'trophy-outline';
    }
  }

  getXpDifference(currentXp: number, previousXp: number): string {
    if (!previousXp) return '';
    const diff = currentXp - previousXp;
    return diff > 0 ? `+${diff}` : `${diff}`;
  }
}
