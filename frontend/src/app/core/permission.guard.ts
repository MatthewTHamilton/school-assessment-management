import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Permission } from '../models/auth';
import { AuthService } from './auth.service';

export function permissionGuard(required: Permission | Permission[]): CanActivateFn {
  const permissions = Array.isArray(required) ? required : [required];

  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    const allowed = permissions.some((p) => auth.can(p));
    if (allowed) {
      return true;
    }

    const role = auth.role();
    if (role === 'Student') {
      return router.createUrlTree(['/my-assignments']);
    }

    return router.createUrlTree(['/classes']);
  };
}