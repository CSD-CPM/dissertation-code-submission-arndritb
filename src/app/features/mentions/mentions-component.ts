import { Component, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Auth, user } from '@angular/fire/auth';
import { MentionsService } from '../../data/mentions.service';
import { UserCacheService } from '../../data/user-cache.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, filter, map, of, startWith, switchMap } from 'rxjs';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-mentions-component',
  imports: [
    IonicModule,
    CommonModule,
    RouterLink,
    DatePipe
  ],
  templateUrl: './mentions-component.html',
  styleUrl: './mentions-component.css'
})
export class MentionsComponent {
  private auth = inject(Auth);
  private svc = inject(MentionsService);
  users = inject(UserCacheService);

  hits = toSignal(
    user(this.auth).pipe(
      filter(Boolean), map(u => (u as any).uid as string),
      switchMap(uid => this.svc.mentions$(uid)),
      switchMap(list => { this.users.ensure(list.map(x => x.senderId)); return of(list); }),
      startWith([] as any[]),
      catchError(() => of([] as any[]))
    ),
    { initialValue: [] as any[] }
  );
}
