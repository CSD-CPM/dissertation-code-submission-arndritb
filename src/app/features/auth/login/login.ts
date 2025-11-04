import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../authentication/auth.service';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NavigationCommands } from '../../../authentication/constants/navigation';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonItem,
  IonInput,
  IonLabel,
  IonList,
  IonRow,
  IonSpinner,
  IonText
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonSpinner,
    IonText,
    ReactiveFormsModule,
    RouterLink
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = signal(false);
  err = signal<string | null>(null);
  submitted = false;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async submit() {
    this.submitted = true;
    if (this.form.invalid) return;

    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.err.set(null);

    try {
      const cred = await this.auth.login(email.trim(), password);
      const params = this.route.snapshot.queryParamMap;
      const fallback = this.router.serializeUrl(this.router.createUrlTree(NavigationCommands.dashboard as any));
      const returnUrl = params.get('returnUrl') || fallback;

      if (!cred.user.emailVerified) {
        await this.router.navigate(NavigationCommands.verify as any, {
          queryParams: { info: 'unverified', email: cred.user.email ?? undefined, returnUrl },
        });
        return;
      }

      await this.router.navigateByUrl(returnUrl);
    } catch (e: any) {
      this.err.set(e?.message ?? String(e));
    } finally {
      this.loading.set(false);
    }
  }
}
