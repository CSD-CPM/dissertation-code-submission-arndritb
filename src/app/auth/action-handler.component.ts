import { ChangeDetectionStrategy, Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { AppAuthService } from "./auth.service";
import { NavigationCommands } from "../authentication/constants/navigation";

@Component({
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p style="padding:2rem;text-align:center">Processing...</p>`
})
export class ActionHandlerComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private auth = inject(AppAuthService);

  async ngOnInit() {
    const mode = this.route.snapshot.queryParamMap.get('mode');
    const code = this.route.snapshot.queryParamMap.get('oobCode');

    if (!mode || !code) {
      await this.router.navigate(NavigationCommands.login as any);
      return;
    }

    if (mode === 'verifyEmail') {
      try {
        const user = await this.auth.applyEmailAction(code);
        if (user?.emailVerified) {
          await this.router.navigate(NavigationCommands.dashboard as any);
        } else {
          await this.router.navigate(NavigationCommands.login as any);
        }
      } catch {
        await this.router.navigate(NavigationCommands.verify as any, { queryParams: { error: 'verify' } });
      }
      return;
    }

    if (mode === 'resetPassword') {
      await this.router.navigate(NavigationCommands.resetPassword as any, { queryParams: { oobCode: code } });
      return;
    }

    await this.router.navigate(NavigationCommands.login as any);
  }
}
