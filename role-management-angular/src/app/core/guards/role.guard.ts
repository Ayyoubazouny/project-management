import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard = (roles: string[]): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const userRoles = auth.currentUser()?.roles ?? [];
  if (roles.some(r => userRoles.includes(r))) return true;
  return router.createUrlTree(['/projects']);
};
