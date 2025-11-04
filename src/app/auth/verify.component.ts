import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { Auth, user } from "@angular/fire/auth";
import { toSignal } from "@angular/core/rxjs-interop";
import { AppAuthService } from "./auth.service";
import { NavigationCommands } from "../authentication/constants/navigation";

@Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section style="max-width:480px;margin:4rem auto;padding:2rem;border:1px solid #e2e8f0;border-radius:1rem">
      <h3 style="font-size:1.5rem;font-weight:600;margin-bottom:1rem">Verify your email</h3>
      <p style="margin-bottom:1.5rem">
        We have sent a verification link to <b>{{ u()?.email || emailHint() }}</b>.
      </p>
      <div style="display:flex;gap:.75rem;margin-bottom:1rem">
        <button type="button" (click)="resend()" [disabled]="resending()"
                style="padding:.65rem 1rem;border-radius:.75rem;background:#4f46e5;color:#fff;font-weight:600">
          @if (!resending()) { Resend } @else { Sending... }
        </button>
        <button type="button" (click)="refresh()" [disabled]="refreshing()"
                style="padding:.65rem 1rem;border-radius:.75rem;background:#1f2937;color:#fff;font-weight:600">
          @if (!refreshing()) { I have verified - Refresh } @else { Checking... }
        </button>
      </div>
      @if (msg()) {
        <p style="color:#1570ef;margin-top:.5rem">{{ msg() }}</p>
      }
      @if (err()) {
        <p style="color:#b42318;margin-top:.5rem">{{ err() }}</p>
      }
    </section>
  `,
})
export class VerifyComponent {
  private authSvc = inject(AppAuthService);
  private auth = inject(Auth);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  u = toSignal(user(this.auth), { initialValue: null as any });
  msg = signal('');
  err = signal('');
  resending = signal(false);
  refreshing = signal(false);
  emailHint = signal('');

  constructor() {
    const qp = this.route.snapshot.queryParamMap;
    const info = qp.get('info');
    const from = qp.get('from');
    const email = qp.get('email');
    const error = qp.get('error');
    if (email) {
      this.emailHint.set(email);
    }
    if (info === 'unverified') {
      this.msg.set('Please verify your email to continue.');
    } else if (from === 'signup') {
      this.msg.set('Account created! Check your inbox to verify your email.');
    }
    if (error === 'verify') {
      this.err.set('Verification link is invalid or expired. Please request a new email.');
    }
  }

  async resend() {
    if (this.resending()) return;
    this.msg.set('');
    this.err.set('');
    this.resending.set(true);
    try {
      const current = this.u();
      await this.authSvc.sendVerification(current);
      this.msg.set('Verification email sent.');
    } catch (e: any) {
      this.err.set(e?.message ?? String(e));
    } finally {
      this.resending.set(false);
    }
  }

  async refresh() {
    if (this.refreshing()) return;
    this.msg.set('');
    this.err.set('');
    this.refreshing.set(true);
    try {
      const refreshed = await this.authSvc.refreshUser();
      if (refreshed?.emailVerified) {
        this.msg.set('Email verified! Redirecting...');
        await this.router.navigate(NavigationCommands.dashboard as any);
      } else {
        this.msg.set('Still waiting for verification.');
      }
    } catch (e: any) {
      this.err.set(e?.message ?? String(e));
    } finally {
      this.refreshing.set(false);
    }
  }
}
