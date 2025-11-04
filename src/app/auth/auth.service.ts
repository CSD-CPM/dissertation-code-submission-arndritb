import { Injectable, inject } from "@angular/core";
import {
  Auth,
  User,
  applyActionCode,
  confirmPasswordReset,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  verifyPasswordResetCode,
} from "@angular/fire/auth";
import { actionCodeSettings } from "./action-code-settings";

@Injectable({ providedIn: 'root' })
export class AppAuthService {
  private auth = inject(Auth);

  async sendReset(email: string) {
    await sendPasswordResetEmail(this.auth, email.trim(), actionCodeSettings);
  }

  async sendVerification(u?: User | null) {
    const user = u ?? this.auth.currentUser;
    if (!user) throw new Error('Not signed in');
    await sendEmailVerification(user, actionCodeSettings);
  }

  async applyEmailAction(oobCode: string) {
    await applyActionCode(this.auth, oobCode);
    return this.refreshUser();
  }

  async refreshUser() {
    const current = this.auth.currentUser;
    if (current) {
      await reload(current);
    }
    return this.auth.currentUser;
  }

  async confirmReset(oobCode: string, newPassword: string) {
    await confirmPasswordReset(this.auth, oobCode, newPassword);
  }

  async verifyResetCode(oobCode: string) {
    return verifyPasswordResetCode(this.auth, oobCode);
  }
}
