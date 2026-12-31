import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Permissions } from '../models/auth';
import { AuthService } from './auth.service';

export const homeGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.role() === 'Student') {
    return router.createUrlTree(['/my-assignments']);
  }
  if (auth.can(Permissions.classesView)) {
    return router.createUrlTree(['/classes']);
  }
  if (auth.can(Permissions.assignmentsView)) {
    return router.createUrlTree(['/my-assignments']);
  }
  return router.createUrlTree(['/login']);
};