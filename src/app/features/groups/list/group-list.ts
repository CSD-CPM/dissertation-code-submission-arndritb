import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  inject,
  OnDestroy,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Auth, user } from '@angular/fire/auth';
import {
  catchError,
  of,
  startWith,
  switchMap,
  tap,
  takeUntil,
  Subject,
} from 'rxjs';
import { GroupService } from '../../../data/group.service';
import { NavigationCommands } from '../../../authentication/constants/navigation';
import { EmptyStateComponent } from '../../../ui/empty-state.component';
import { LoadingSpinnerComponent } from '../../../ui/loading-spinner.component';
import { ErrorBannerComponent } from '../../../ui/error-banner.component';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-group-list',
  standalone: true,
  imports: [
    CommonModule,
    IonicModule,
    RouterLink,
    EmptyStateComponent,
    LoadingSpinnerComponent,
    ErrorBannerComponent,
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './group-list.html',
  styleUrl: './group-list.css',
})
export class GroupList implements OnDestroy {
  private gs = inject(GroupService);
  private auth = inject(Auth);
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  loading = signal(true);
  err = signal('');
  me = signal<any>(null);
  groups = signal<any[]>([]);

  constructor() {
    console.log('🚀 GroupList component initialized');

    user(this.auth)
      .pipe(
        takeUntil(this.destroy$),
        tap((u) => {
          console.log(
            '👤 User changed:',
            u ? { uid: u.uid, email: u.email } : 'null',
          );
          this.me.set(u);
          this.loading.set(true);
          this.err.set('');
        }),
        switchMap((u) => {
          if (u) {
            console.log(
              '✅ User is authenticated, loading groups for uid:',
              u.uid,
            );
            return this.gs.myGroups$(u.uid).pipe(
              tap((groups) => {
                console.log('📋 Groups loaded:', groups.length, 'groups');
                console.log('📋 Groups data:', groups);
                this.groups.set(groups);
                this.loading.set(false);
              }),
              catchError((error) => {
                console.error('❌ Error loading groups:', error);
                this.err.set(error?.message ?? 'Failed to load groups');
                this.loading.set(false);
                return of([]);
              }),
            );
          } else {
            console.log('❌ No authenticated user');
            this.groups.set([]);
            this.loading.set(false);
            return of([]);
          }
        }),
        catchError((error) => {
          console.error('❌ Error in user subscription:', error);
          this.err.set(error?.message ?? 'Failed to load groups');
          this.loading.set(false);
          return of([]);
        }),
      )
      .subscribe();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  open(id: string) {
    console.log('🔗 Opening group with ID:', id);
    console.log('🔗 Navigation command:', NavigationCommands.group(id));
    this.router.navigate(NavigationCommands.group(id) as any);
  }
}
