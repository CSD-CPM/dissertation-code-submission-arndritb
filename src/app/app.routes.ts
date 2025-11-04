import { Routes } from '@angular/router';
import { RouteSegment } from './authentication/constants/navigation';

export const mainRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.component').then((c) => c.HomeComponent),
  },
  {
    path: RouteSegment.registration,
    loadComponent: () =>
      import('./features/auth/registration/registration').then(
        (c) => c.Registration,
      ),
  },
  {
    path: RouteSegment.login,
    loadComponent: () =>
      import('./features/auth/login/login').then((c) => c.Login),
  },
  {
    path: RouteSegment.forgot,
    loadComponent: () =>
      import('./auth/forgot.component').then((c) => c.ForgotComponent),
  },
  {
    path: RouteSegment.verify,
    loadComponent: () =>
      import('./auth/verify.component').then((c) => c.VerifyComponent),
  },
  {
    path: RouteSegment.resetPassword,
    loadComponent: () =>
      import('./auth/reset-password.component').then(
        (c) => c.ResetPasswordComponent,
      ),
  },
  {
    path: RouteSegment.authAction,
    loadComponent: () =>
      import('./auth/action-handler.component').then(
        (c) => c.ActionHandlerComponent,
      ),
  },
  {
    path: RouteSegment.privateRoot,
    title: 'private title resolver',
    loadChildren: () => import('./private.routes').then((m) => m.lazyRoutes),
    runGuardsAndResolvers: 'always',
  },
];

export const routes: Routes = [...mainRoutes];
