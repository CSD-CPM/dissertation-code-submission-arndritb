import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { AppAuthService } from "./auth.service";
import { NavigationCommands } from "../authentication/constants/navigation";

@Component({
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section style="max-width:420px;margin:4rem auto;padding:2rem;border:1px solid #e2e8f0;border-radius:1rem">
      <h3 style="font-size:1.5rem;font-weight:600;margin-bottom:1rem">Reset password</h3>
      @if (verifying()) {
        <p>Checking reset link...</p>
      } @else {
        <form (ngSubmit)="submit()" style="display:flex;flex-direction:column;gap:1rem">
          <input type="password" [(ngModel)]="password" name="password" placeholder="New password" required minlength="6"
                 style="padding:.75rem 1rem;border:1px solid #cbd5f5;border-radius:.75rem" />
          <input type="password" [(ngModel)]="confirm" name="confirm" placeholder="Confirm password" required minlength="6"
                 style="padding:.75rem 1rem;border:1px solid #cbd5f5;border-radius:.75rem" />
          <button type="submit" [disabled]="loading()"
                  style="padding:.75rem 1rem;border-radius:.75rem;background:#4f46e5;color:#fff;font-weight:600">
            @if (!loading()) { Update password } @else { Updating... }
          </button>
        </form>
        @if (email()) {
          <p style="margin-top:1rem;font-size:.9rem;color:#4b5563">Resetting password for <b>{{ email() }}</b></p>
        }
      }
      @if (msg()) {
        <p style="color:#1570ef;margin-top:1rem">{{ msg() }}</p>
      }
      @if (err()) {
        <p style="color:#b42318;margin-top:1rem">{{ err() }}</p>
      }
    </section>
  `,
})
export class ResetPasswordComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AppAuthService);

  password = '';
  confirm = '';
  code = '';

  verifying = signal(true);
  loading = signal(false);
  msg = signal('');
  err = signal('');
  email = signal('');

  async ngOnInit() {
    this.code = this.route.snapshot.queryParamMap.get('oobCode') ?? '';
    if (!this.code) {
      await this.router.navigate(NavigationCommands.forgot as any);
      return;
    }
    try {
      const email = await this.auth.verifyResetCode(this.code);
      this.email.set(email ?? '');
    } catch (e: any) {
      this.err.set('Reset link is invalid or has expired.');
      setTimeout(() => this.router.navigate(NavigationCommands.forgot as any), 2000);
    } finally {
      this.verifying.set(false);
    }
  }

  async submit() {
    if (this.loading() || this.verifying()) return;
    this.msg.set('');
    this.err.set('');
    if (this.password.length < 6) {
      this.err.set('Password must be at least 6 characters.');
      return;
    }
    if (this.password !== this.confirm) {
      this.err.set('Passwords do not match.');
      return;
    }
    this.loading.set(true);
    try {
      await this.auth.confirmReset(this.code, this.password);
      this.msg.set('Password updated. You may now sign in.');
      this.password = '';
      this.confirm = '';
      setTimeout(() => this.router.navigate(NavigationCommands.login as any), 1500);
    } catch (e: any) {
      this.err.set(e?.message ?? String(e));
    } finally {
      this.loading.set(false);
    }
  }
}
