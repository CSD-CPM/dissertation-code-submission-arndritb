import {
  Component,
  computed,
  effect,
  inject,
  signal,
  CUSTOM_ELEMENTS_SCHEMA,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { GroupService } from '../../../data/group.service';
import { Auth } from '@angular/fire/auth';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { FileService } from '../../../data/file.service';
import { UserCacheService } from '../../../data/user-cache.service';
import { CommonModule, DatePipe } from '@angular/common';
import { GroupSectionNavComponent } from '../shared/group-section-nav.component';
import { LoadingSpinnerComponent } from '../../../ui/loading-spinner.component';
import { EmptyStateComponent } from '../../../ui/empty-state.component';
import { ErrorBannerComponent } from '../../../ui/error-banner.component';
import { LoadingService } from '../../../ui/loading.service';
import { catchError, of, startWith, tap } from 'rxjs';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-group-chat',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    IonicModule,
    FormsModule,
    DatePipe,
    CommonModule,
    GroupSectionNavComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ErrorBannerComponent,
  ],
  templateUrl: './group-chat.html',
  styleUrl: './group-chat.css',
})
export class GroupChat {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private gs = inject(GroupService);
  private auth = inject(Auth);
  private filesSvc = inject(FileService);
  private loadingSvc = inject(LoadingService);
  protected users = inject(UserCacheService);

  uid = this.auth.currentUser?.uid!;
  groupId = this.route.snapshot.paramMap.get('groupId')!;
  loading = true;
  err = '';
  messages = toSignal(
    this.gs.messages$(this.groupId).pipe(
      tap(() => {
        this.loading = false;
        this.err = '';
      }),
      startWith([] as any[]),
      catchError((error) => {
        this.err = error?.message ?? 'Failed to load messages';
        this.loading = false;
        return of([] as any[]);
      }),
    ),
    { initialValue: [] as any[] },
  );
  draft = signal('');
  sendError = signal<string | null>(null);

  members = toSignal(this.gs.members$(this.groupId), {
    initialValue: [] as any[],
  });

  private picked = new Set<string>();
  private pendingMid = this.route.snapshot.queryParamMap.get('mid');

  suggest = computed(() => {
    const txt = this.draft();
    const m = txt.match(/@([^\s]{0,24})$/);
    if (!m) return [];
    const q = m[1].toLowerCase();
    const list = this.members() as Array<{ id: string }>;
    return list
      .map((x) => ({ id: x.id, name: this.users.name(x.id).toLowerCase() }))
      .filter((x) => x.name.includes(q))
      .slice(0, 6)
      .map((x) => ({ id: x.id }));
  });

  insertMention(member: { id: string }) {
    const name = this.users.name(member.id);
    this.draft.update((v) => v.replace(/@([^\s]{0,24})$/, `@${name} `));
    this.picked.add(member.id);
  }

  reads = toSignal(this.gs.reads$(this.groupId), { initialValue: [] as any[] });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const mid = params.get('mid');
      this.pendingMid = mid;
      if (mid) {
        this.tryScrollPending();
      }
    });

    effect(() => {
      const list = this.messages();
      const ids = Array.from(new Set(list.map((m) => m.senderId)));
      this.users.ensure(this.members().map((m: any) => m.id));
      this.tryScrollPending(list);
      if (!list.length) return;
      const last = list[list.length - 1];
      if (last.senderId) {
        this.gs.setLastSeen(this.groupId, last.id, last.createdAt);
      }
    });
  }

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
      el.scrollIntoView({
        behavior: attempt === 0 ? 'smooth' : 'auto',
        block: 'center',
      });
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

  seenCount = (msg: any) => {
    const r = this.reads();
    return r.filter(
      (x) =>
        (x.lastSeenAt?.toMillis?.() ?? x.lastSeenAt) >=
        (msg.createdAt?.toMillis?.() ?? msg.createdAt),
    ).length;
  };


  async send() {
    const text = this.draft().trim();
    if (!text) {
      this.clearSendError();
      return;
    }

    if (text.length > 2000) {
      this.showSendError('Message is too long (max 2000 characters).');
      return;
    }

    const nameToUid = new Map<string, string>();
    for (const m of this.members() as any[])
      nameToUid.set(this.users.name(m.id), m.id);

    const textMentions: string[] = [];
    const atNames = text.match(/@([^\s,.:;!?]+)/g) || [];
    for (const tag of atNames) {
      const raw = tag.slice(1);
      const uid = nameToUid.get(raw);
      if (uid) textMentions.push(uid);
    }

    const mentions = Array.from(new Set([...this.picked, ...textMentions]));

    this.loadingSvc.show();
    try {
      await this.gs.sendMessage(this.groupId, text, mentions);
      this.picked.clear();
      this.draft.set('');
      this.clearSendError();
    } catch (e: any) {
      this.handleSendError(e);
    } finally {
      this.loadingSvc.hide();
    }
  }

  parts(
    msg: any,
  ): Array<{ t: 'mention' | 'text'; text: string; uid?: string }> {
    const mentions: string[] = msg.mentions || [];
    if (!mentions.length) return [{ t: 'text', text: msg.text }];

    const nameMap = mentions
      .map((uid) => ({ uid, name: this.users.name(uid) }))
      .filter((x) => !!x.name)
      .sort((a, b) => b.name.length - a.name.length);

    let s = msg.text;
    const out: Array<{ t: 'mention' | 'text'; text: string; uid?: string }> =
      [];

    while (s.length) {
      let matched = false;
      for (const { uid, name } of nameMap) {
        if (s.startsWith('@' + name)) {
          out.push({ t: 'mention', text: name, uid });
          s = s.slice(name.length + 1);
          matched = true;
          break;
        }
      }
      if (!matched) {
        const at = s.indexOf('@');
        if (at === -1) {
          out.push({ t: 'text', text: s });
          break;
        }
        out.push({ t: 'text', text: s.slice(0, at) });
        s = s.slice(at);
      }
    }
    return out;
  }

  openProfile(uid: string) {
    console.log('open profile', uid);
  }

  onInput() {
    this.clearSendError();
  }

  async sendAttachment(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      this.showSendError('File is too large (max 10 MB).');
      input.value = '';
      return;
    }
    const type = file.type || '';
    const allowed = /^(image\/(png|jpeg|gif)|application\/pdf|text\/plain)$/i;
    if (!allowed.test(type)) {
      this.showSendError(
        'Unsupported file type. Allowed: PNG, JPEG, GIF, PDF, TXT.',
      );
      input.value = '';
      return;
    }

    this.loadingSvc.show();
    try {
      const meta = await this.filesSvc.uploadToGroup(this.groupId, file);
      await this.gs.sendFileMessage(this.groupId, meta);
      this.clearSendError();
    } catch (e: any) {
      this.handleSendError(e);
    } finally {
      this.loadingSvc.hide();
      input.value = '';
    }
  }

  private showSendError(message: string) {
    this.sendError.set(message);
  }

  private clearSendError() {
    this.sendError.set(null);
  }

  private handleSendError(error: any) {
    const code: string | undefined = error?.code;
    if (code === 'permission-denied') {
      this.showSendError("You're sending too fast.");
    } else if (error?.message) {
      this.showSendError(error.message);
    } else {
      this.showSendError('Failed to send message.');
    }
  }
}
