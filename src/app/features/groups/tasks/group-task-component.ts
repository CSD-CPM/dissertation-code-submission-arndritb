import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Task, TaskService } from '../../../data/task.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { GroupSectionNavComponent } from '../shared/group-section-nav.component';
import { GroupService } from '../../../data/group.service';
import { CommonModule, DatePipe } from '@angular/common';
import { LoadingSpinnerComponent } from '../../../ui/loading-spinner.component';
import { EmptyStateComponent } from '../../../ui/empty-state.component';
import { ErrorBannerComponent } from '../../../ui/error-banner.component';
import { catchError, of, startWith, tap } from 'rxjs';
import { Auth } from '@angular/fire/auth';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-group-task-component',
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    GroupSectionNavComponent,
    DatePipe,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ErrorBannerComponent
  ],
  templateUrl: './group-task-component.html',
  styleUrl: './group-task-component.css'
})
export class GroupTaskComponent implements OnInit, OnDestroy {
  private readonly tickIntervalMs = 60_000;
  private route = inject(ActivatedRoute);
  private tasksSvc = inject(TaskService);
  private groupService = inject(GroupService);
  private auth = inject(Auth);

  private tick: ReturnType<typeof setInterval> | null = null;
  private stopAuthListener: (() => void) | null = null;

  groupId = this.route.snapshot.paramMap.get('groupId')!;
  uid = this.auth.currentUser?.uid ?? '';
  loading = true;
  err = '';
  now = signal(Date.now());

  tasks = toSignal(
    this.tasksSvc.tasks$(this.groupId).pipe(
      tap(() => {
        this.loading = false;
        this.err = '';
      }),
      startWith([] as (Task & { id: string })[]),
      catchError(error => {
        this.err = error?.message ?? 'Failed to load tasks';
        this.loading = false;
        return of([] as (Task & { id: string })[]);
      })
    ),
    { initialValue: [] as (Task & { id: string })[] }
  );

  members = toSignal(this.groupService.members$(this.groupId), { initialValue: [] as any[] });

  myDueSoon = computed(() => {
    const tasks = this.tasks() as any[];
    return tasks
      .filter(t => (t.assignees || []).includes(this.uid) && this.isDueSoon(t))
      .sort((a, b) => (this.dueMillis(a) ?? Number.POSITIVE_INFINITY) - (this.dueMillis(b) ?? Number.POSITIVE_INFINITY));
  });

  ngOnInit() {
    this.now.set(Date.now());
    this.tick = setInterval(() => this.now.set(Date.now()), this.tickIntervalMs);

    if (!this.uid && typeof this.auth.onAuthStateChanged === 'function') {
      this.stopAuthListener = this.auth.onAuthStateChanged(user => {
        this.uid = user?.uid ?? '';
      });
    }
  }

  ngOnDestroy() {
    if (this.tick) {
      clearInterval(this.tick);
      this.tick = null;
    }
    if (this.stopAuthListener) {
      this.stopAuthListener();
      this.stopAuthListener = null;
    }
  }

  displayAssignees(task: Task): string {
    return task.assignees?.length ? task.assignees.join(', ') : 'None';
  }

  title = '';
  assignee = '';
  due = '';

  async addTask() {
    const as = this.assignee.trim() ? [this.assignee.trim()] : [];
    const dueAt = this.due ? new Date(`${this.due}T23:59:59`) : null;
    await this.tasksSvc.create(this.groupId, this.title.trim(), as, 5, dueAt ?? undefined);
    this.title = '';
    this.assignee = '';
    this.due = '';
  }

  progress = computed(() => {
    const all = this.tasks().length;
    if (!all) return 0;
    const done = this.tasks().filter(t => t.status === 'done').length;
    return Math.round((done / all) * 100);
  });

  byStatus(s: Task['status']) {
    return this.tasks().filter(t => t.status === s);
  }

  async move(t: Task & { id: string }, status: Task['status']) {
    await this.tasksSvc.setStatus(this.groupId, t.id, status);
  }

  dateValue(d: any): string | null {
    if (!d) return null;
    const dt = typeof d.toDate === 'function' ? d.toDate() : new Date(d);
    if (!(dt instanceof Date) || Number.isNaN(dt.getTime())) return null;
    const y = dt.getFullYear();
    const m = (`0${dt.getMonth() + 1}`).slice(-2);
    const da = (`0${dt.getDate()}`).slice(-2);
    return `${y}-${m}-${da}`;
  }

  async updateDue(t: Task & { id: string }, ymd: string | null) {
    const dueAt = ymd ? new Date(`${ymd}T23:59:59`) : null;
    await this.tasksSvc.setDueDate(this.groupId, t.id, dueAt);
  }

  isOverdue(t: Task) {
    const due = this.dueMillis(t);
    if (due === null || t.status === 'done') return false;
    return due < this.now();
  }

  isDueSoon(t: Task) {
    const due = this.dueMillis(t);
    if (due === null || t.status === 'done') return false;
    const windowEnd = this.now() + 24 * 60 * 60 * 1000;
    return due >= this.now() && due <= windowEnd;
  }

  private dueMillis(task: Task): number | null {
    const value: any = task.dueAt;
    if (!value) return null;
    if (typeof value.toMillis === 'function') {
      return value.toMillis();
    }
    const date = value instanceof Date ? value : new Date(value);
    const ms = date.getTime();
    return Number.isFinite(ms) ? ms : null;
  }
}
