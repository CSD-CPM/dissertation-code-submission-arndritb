import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DmService } from '../../data/dm.service';
import { Router, RouterLink } from '@angular/router';
import { Auth, user } from '@angular/fire/auth';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationCommands } from '../../authentication/constants/navigation';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-app-private-route',
  standalone: true,
  imports: [
    IonicModule,
    RouterLink,
    FormsModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './app-private-route.html',
  styleUrl: './app-private-route.css'
})
export class AppPrivateRoute implements OnInit {
  targetUid = signal('');
  private auth = inject(Auth);

  me = toSignal(user(this.auth), { initialValue: null });

  public ngOnInit() {
    console.log("me ", this.me());
  }

  constructor(private dm: DmService, private router: Router) {}

  async startWith(input?: string) {
    const raw = (input ?? this.targetUid()).trim();
    if (!raw) return;
    const id = await this.dm.getOrCreateDm(raw);
    this.targetUid.set('');
    await this.router.navigate(NavigationCommands.dm(id) as any);
  }

  go(commands: readonly unknown[]) {
    return commands as any;
  }

  protected readonly nav = NavigationCommands;

  async logout() {
    await this.auth.signOut();
    await this.router.navigate(NavigationCommands.login as any);
  }
}

