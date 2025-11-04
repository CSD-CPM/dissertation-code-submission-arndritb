import { ChangeDetectionStrategy, Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AppAuthService } from "./auth.service";

@Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section style="max-width:420px;margin:4rem auto;padding:2rem;border:1px solid #e2e8f0;border-radius:1rem">
      <h3 style="font-size:1.5rem;font-weight:600;margin-bottom:1.5rem">Forgot password</h3>
      <form (ngSubmit)="submit()" style="display:flex;flex-direction:column;gap:1rem">
        <input [(ngModel)]="email" name="email" type="email" placeholder="Email" required
               style="padding:.75rem 1rem;border:1px solid #cbd5f5;border-radius:.75rem" />
        <button type="submit" [disabled]="loading()"
                style="padding:.75rem 1rem;border-radius:.75rem;background:#4f46e5;color:#fff;font-weight:600">
          @if (!loading()) { Send reset link } @else { Sending... }
        </button>
      </form>
      @if (msg()) {
        <p style="color:#1570ef;margin-top:1rem">{{ msg() }}</p>
      }
      @if (err()) {
        <p style="color:#b42318;margin-top:1rem">{{ err() }}</p>
      }
    </section>
  `,
  imports: [FormsModule],
})
export class ForgotComponent {
  private auth = inject(AppAuthService);
  email = '';
  loading = signal(false);
  msg = signal('');
  err = signal('');

  async submit() {
    if (this.loading()) return;
    this.msg.set('');
    this.err.set('');
    this.loading.set(true);
    try {
      await this.auth.sendReset(this.email.trim());
      this.msg.set('Reset link sent if the email exists.');
    } catch (e: any) {
      this.err.set(e?.message ?? String(e));
    } finally {
      this.loading.set(false);
    }
  }
}
