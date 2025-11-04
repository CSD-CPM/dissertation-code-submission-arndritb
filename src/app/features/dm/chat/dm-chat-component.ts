import { Component, CUSTOM_ELEMENTS_SCHEMA, OnDestroy, OnInit, effect, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DmService } from '../../../data/dm.service';
import { Auth } from '@angular/fire/auth';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { debounceTime, Subject } from 'rxjs';
import { TypingService } from '../../../realtime/typing.service';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-dm-chat-component',
  standalone: true,
  imports: [
    IonicModule,
    FormsModule,
    CommonModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './dm-chat-component.html',
  styleUrl: './dm-chat-component.css'
})
export class DmChatComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dm = inject(DmService);
  private auth = inject(Auth);
  private typingSvc = inject(TypingService);

  typing = false;
  othersTyping: string[] = [];
  private key$ = new Subject<void>();
  private stopWatch?: () => void;

  private pendingMid = this.route.snapshot.queryParamMap.get('mid');

  constructor() {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const mid = params.get('mid');
        this.pendingMid = mid;
        if (mid) {
          this.tryScrollPending();
        }
      });

    effect(() => {
      const list = this.messages();
      this.tryScrollPending(list);
    });
  }

  uid = this.auth.currentUser?.uid!;
  dmId = this.route.snapshot.paramMap.get('dmId')!;
  messages = toSignal(this.dm.messages$(this.dmId), { initialValue: [] as any[] });
  draft = '';

  private tryScrollPending(list: Array<{ id: string }> = this.messages()) {
    const mid = this.pendingMid;
    if (!mid) {
      return;
    }

    const hasMessage = list.some((m) => m.id === mid);
    if (!hasMessage) {
      return;
    }

    this.scheduleScroll(mid);
  }

  private scheduleScroll(mid: string, attempt = 0) {
    if (typeof document === 'undefined' || attempt > 8) {
      return;
    }

    const delay = attempt === 0 ? 0 : 150;
    setTimeout(() => {
      const el = document.getElementById(`m-${mid}`);
      if (!el) {
        this.scheduleScroll(mid, attempt + 1);
        return;
      }

      el.classList.add('message-jump');
      el.scrollIntoView({ behavior: attempt === 0 ? 'smooth' : 'auto', block: 'center' });
      setTimeout(() => el.classList.remove('message-jump'), 2000);
      this.clearPendingMid();
    }, delay);
  }

  private clearPendingMid() {
    if (!this.pendingMid) {
      return;
    }

    this.pendingMid = null;

    if (typeof window === 'undefined') {
      return;
    }

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mid: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  ngOnInit() {
    this.stopWatch = this.typingSvc.watchTyping('dm', this.dmId, uids => {
      this.othersTyping = uids.filter(u => u !== this.uid);
    });
    this.key$.pipe(debounceTime(800)).subscribe(() => this.typingSvc.setTyping('dm', this.dmId, false));
  }


  ngOnDestroy() { this.stopWatch?.(); }


  onInput() {
    if (!this.typing) { this.typing = true; this.typingSvc.setTyping('dm', this.dmId, true); }
    this.key$.next();
  }

  async send() {
    const t = this.draft.trim();
    if (!t) return;
    await this.dm.send(this.dmId, t);
    this.draft = '';
    this.typing = false;
    await this.typingSvc.setTyping('dm', this.dmId, false);
  }

}

