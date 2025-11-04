import { inject } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { Auth, user } from '@angular/fire/auth';
import { map } from 'rxjs/operators';

export const authGuard: CanActivateFn = (route, state): any => {
  const auth = inject(Auth);
  const router = inject(Router);
  return user(auth).pipe(map(u => {
    if (u) return true;
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }) as UrlTree;
  }));
};
