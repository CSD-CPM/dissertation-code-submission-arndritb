import { Component } from '@angular/core';
import {
  Router,
  NavigationStart,
  NavigationEnd,
  NavigationCancel,
  NavigationError,
} from '@angular/router';
import {
  IonApp,
  IonContent,
  IonHeader,
  IonRouterOutlet,
} from '@ionic/angular/standalone';
import { ToastComponent } from './ui/toast.component';
import { LoadingOverlayComponent } from './ui/loading-overlay.component';
import { PresenceService } from './realtime/presence.service';
import { LoadingService } from './ui/loading.service';
import { NavbarComponent } from './navbar/navbar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    IonApp,
    IonContent,
    IonHeader,
    IonRouterOutlet,
    ToastComponent,
    LoadingOverlayComponent,
    NavbarComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'collaborative-learning-app';

  constructor(
    private _presence: PresenceService,
    private r: Router,
    private L: LoadingService,
  ) {
    this.r.events.subscribe((e) => {
      if (e instanceof NavigationStart) {
        this.L.show();
      }
      if (
        e instanceof NavigationEnd ||
        e instanceof NavigationCancel ||
        e instanceof NavigationError
      ) {
        this.L.hide();
      }
    });
  }
}
