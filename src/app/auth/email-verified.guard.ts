import { inject } from "@angular/core";
import { CanActivateFn, Router, UrlTree } from "@angular/router";
import { Auth, user } from "@angular/fire/auth";
import { map, take } from "rxjs";

export const emailVerifiedGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  return user(auth).pipe(
    take(1),
    map((u) => {
      if (!u) {
        return router.createUrlTree(['/login']);
      }
      if (u.emailVerified) {
        return true;
      }
      return router.createUrlTree(['/verify']);
    })
  );
};
