import { Component, inject, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import {
  IonToolbar,
  IonButtons,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonChip,
  IonAvatar,
} from '@ionic/angular/standalone';
import { Auth, user } from '@angular/fire/auth';
import { GamificationService } from '../data/gamification.service';
import { AuthService } from '../authentication/auth.service';
import { NavigationCommands } from '../authentication/constants/navigation';

@Component({
  selector: 'app-navbar',
  imports: [
    NgIf,
    RouterLink,
    IonToolbar,
    IonButtons,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonChip,
    IonAvatar,
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  public isOpen = signal(false);
  public isLoggedIn = signal(false);
  public isEmailVerified = signal(false);
  public currentUser = signal<any>(null);

  #auth = inject(Auth);
  #gam = inject(GamificationService);
  #authService = inject(AuthService);
  #router = inject(Router);
  #uid = signal<string | null>(null);
  stats = signal<any | null>(null);

  nav = NavigationCommands;

  constructor() {
    this.#authService.isLoggedIn$.subscribe((loggedIn) => {
      this.isLoggedIn.set(loggedIn);
    });

    user(this.#auth).subscribe((u) => {
      this.currentUser.set(u);
      const uid = (u as any)?.uid ?? null;
      this.#uid.set(uid);

      this.isEmailVerified.set(u?.emailVerified ?? false);

      if (!uid) {
        this.stats.set(null);
        return;
      }

      this.#gam.stats$(uid).subscribe((s) => {
        this.stats.set(s);
      });
    });
  }

  toggleMenu() {
    this.isOpen.set(!this.isOpen());
  }

  async logout() {
    try {
      await this.#authService.logout();
      this.#router.navigate(['/login']);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }

  isPublicRoute(): boolean {
    const currentUrl = this.#router.url;
    return (
      currentUrl.includes('/login') ||
      currentUrl.includes('/registration') ||
      currentUrl.includes('/forgot') ||
      currentUrl.includes('/verify') ||
      currentUrl.includes('/reset-password') ||
      currentUrl.includes('/auth/action')
    );
  }

  goToVerify() {
    this.#router.navigate(this.nav.verify as any);
  }
}
