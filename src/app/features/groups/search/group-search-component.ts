import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SearchService } from '../../../data/search.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { map, startWith, switchMap } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { GroupSectionNavComponent } from '../shared/group-section-nav.component';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-group-search-component',
  imports: [
    IonicModule,
    FormsModule,
    CommonModule,
    GroupSectionNavComponent
  ],
  templateUrl: './group-search-component.html',
  styleUrl: './group-search-component.css'
})
export class GroupSearchComponent {
  private route = inject(ActivatedRoute);
  private svc = inject(SearchService);
  groupId = this.route.snapshot.paramMap.get('groupId')!;
  q = this.route.snapshot.queryParamMap.get('q') || '';

  msgs = toSignal(
    this.route.queryParamMap.pipe(
      map(pm => (pm.get('q')||'').trim()),
      switchMap(term => term ? this.svc.messages$(this.groupId, term) : [ [] ]),
      startWith([])
    ), { initialValue: [] as any[] });

  nts = toSignal(
    this.route.queryParamMap.pipe(
      map(pm => (pm.get('q')||'').trim()),
      switchMap(term => term ? this.svc.notes$(this.groupId, term) : [ [] ]),
      startWith([])
    ), { initialValue: [] as any[] });

  go() { history.replaceState(null,'',`?q=${encodeURIComponent(this.q)}`); }
}
