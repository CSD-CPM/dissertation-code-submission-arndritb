import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FileService, StoredFile } from '../../../data/file.service';
import { GroupSectionNavComponent } from '../shared/group-section-nav.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { LoadingSpinnerComponent } from '../../../ui/loading-spinner.component';
import { EmptyStateComponent } from '../../../ui/empty-state.component';
import { ErrorBannerComponent } from '../../../ui/error-banner.component';
import { LoadingService } from '../../../ui/loading.service';
import { catchError, of, startWith, tap } from 'rxjs';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-group-files-component',
  imports: [
    IonicModule,
    CommonModule,
    GroupSectionNavComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ErrorBannerComponent
  ],
  templateUrl: './group-files-component.html',
  styleUrl: './group-files-component.css'
})
export class GroupFilesComponent {
  private route = inject(ActivatedRoute);
  private fs = inject(FileService);
  private L = inject(LoadingService);

  groupId = this.route.snapshot.paramMap.get('groupId')!;
  loading = true;
  err = '';
  files = toSignal(
    this.fs.files$(this.groupId).pipe(
      tap(() => {
        this.loading = false;
        this.err = '';
      }),
      startWith([] as (StoredFile & { id: string })[]),
      catchError(error => {
        this.err = error?.message ?? 'Failed to load files';
        this.loading = false;
        return of([] as (StoredFile & { id: string })[]);
      })
    ),
    { initialValue: [] as (StoredFile & { id: string })[] }
  );
  pct = signal(-1);

  async onPick(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.pct.set(0);
    this.L.show();
    try {
      await this.fs.uploadToGroup(this.groupId, file, (p) => this.pct.set(p));
    } catch (error: any) {
      this.err = error?.message ?? 'Failed to upload file.';
    } finally {
      this.L.hide();
      this.pct.set(-1);
      input.value = '';
    }
  }

  previewType(f: StoredFile) {
    if ((f.contentType || '').startsWith('image/')) return 'image';
    if (f.contentType === 'application/pdf') return 'pdf';
    return 'other';
  }
}
