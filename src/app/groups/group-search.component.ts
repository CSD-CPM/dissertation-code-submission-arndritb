import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { combineLatest, map, of, switchMap, catchError } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SearchService } from '../data/search.service';
import { GroupSectionNavComponent } from '../features/groups/shared/group-section-nav.component';
import { LoadingSpinnerComponent } from '../ui/loading-spinner.component';
import { EmptyStateComponent } from '../ui/empty-state.component';
import { ErrorBannerComponent } from '../ui/error-banner.component';

type SearchResults = { term: string; msgs: any[]; notes: any[] };

@Component({
  selector: 'app-group-search',
  standalone: true,
  imports: [
    IonicModule,
    FormsModule,
    CommonModule,
    GroupSectionNavComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ErrorBannerComponent,
  ],
  template: `
    <ion-header collapse="condense">
      <ion-toolbar>
        <ion-title>Search</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="group-search-content" fullscreen>
      <div class="content-wrapper">
        <section class="space-y-8">
          <app-group-section-nav [groupId]="groupId"></app-group-section-nav>

          <header class="space-y-2">
            <h3 class="text-lg font-semibold text-slate-900">Search</h3>
            <p class="text-sm text-slate-500">
              Find messages and notes across your group.
            </p>
          </header>

          <form (ngSubmit)="go()" class="flex flex-col gap-3 sm:flex-row">
            <label class="sr-only" for="group-search">Search</label>
            <input
              id="group-search"
              [(ngModel)]="q"
              name="q"
              placeholder="Search..."
              class="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              class="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              Search
            </button>
          </form>

          <app-error [msg]="err"></app-error>
          <app-spinner [show]="loading"></app-spinner>
          <app-empty
            *ngIf="!loading && !err && emptyVisible()"
            [title]="emptyTitle()"
            subtitle="Try a different keyword or check your spelling."
          ></app-empty>

          <div class="grid gap-6 md:grid-cols-2" *ngIf="!err && hasHits()">
            <section
              class="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-800">Messages</h4>
                <span
                  class="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500"
                  >{{ results().msgs.length }}</span
                >
              </div>
              <div class="space-y-3">
                @for (m of results().msgs; track m.id) {
                  <article
                    class="rounded-xl border border-slate-100 bg-slate-50/60 p-4 text-sm text-slate-700"
                  >
                    <div
                      class="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500"
                    >
                      {{ m.senderId }}
                    </div>
                    <p class="text-slate-700">{{ m.text }}</p>
                  </article>
                }
              </div>
            </section>

            <section
              class="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-semibold text-slate-800">Notes</h4>
                <span
                  class="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500"
                  >{{ results().notes.length }}</span
                >
              </div>
              <div class="space-y-3">
                @for (n of results().notes; track n.id) {
                  <article
                    class="rounded-xl border border-slate-100 bg-slate-50/60 p-4"
                  >
                    <h5 class="truncate text-sm font-semibold text-slate-900">
                      {{ n.title }}
                    </h5>
                  </article>
                }
              </div>
            </section>
          </div>
        </section>
      </div>
    </ion-content>
  `,
  styles: [
    `
      .group-search-content {
        --background: var(--color-background);
        --offset-top: 0;
        --offset-bottom: 0;
        --padding-top: 0;
      }

      .content-wrapper {
        max-width: var(--app-content-max-width);
        margin: 0 auto;
        padding: var(--app-spacing-lg);
        padding-top: var(--app-spacing-sm);
      }
    `,
  ],
})
export class GroupSearchComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private svc = inject(SearchService);

  readonly groupId = this.route.snapshot.paramMap.get('groupId')!;
  q = this.route.snapshot.queryParamMap.get('q') || '';

  loading = false;
  err = '';

  private readonly resultsSignal = signal<SearchResults>({
    term: this.q.trim(),
    msgs: [],
    notes: [],
  });

  readonly results = computed(() => this.resultsSignal());
  readonly emptyVisible = computed(() => {
    const data = this.results();
    return !!data.term && data.msgs.length === 0 && data.notes.length === 0;
  });
  readonly emptyTitle = computed(() => {
    const term = this.results().term;
    return term ? `No results for '${term}'` : 'No results';
  });
  readonly hasHits = computed(() => {
    const data = this.results();
    return !!data.term && (data.msgs.length > 0 || data.notes.length > 0);
  });

  constructor() {
    this.route.queryParamMap
      .pipe(
        map((pm) => (pm.get('q') || '').trim()),
        switchMap((term) => {
          this.q = term;
          if (!term) {
            this.loading = false;
            this.err = '';
            return of({ term: '', msgs: [], notes: [] });
          }

          this.loading = true;
          this.err = '';
          const msgs$ = this.svc.messages$(this.groupId, term);
          const notes$ = this.svc.notes$(this.groupId, term);
          return combineLatest([msgs$, notes$]).pipe(
            map(([msgs, notes]) => ({ term, msgs, notes })),
            catchError((error) => {
              this.err = error?.message ?? 'Search failed';
              this.loading = false;
              return of({ term, msgs: [], notes: [] });
            }),
          );
        }),
        catchError((error) => {
          this.err = error?.message ?? 'Search failed';
          this.loading = false;
          return of({ term: '', msgs: [], notes: [] });
        }),
        takeUntilDestroyed(),
      )
      .subscribe((payload) => {
        this.resultsSignal.set(payload);
        this.loading = false;
      });
  }

  async go() {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: this.q.trim() || null },
      queryParamsHandling: 'merge',
    });
  }
}
