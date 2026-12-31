import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiErrorService } from './api-error.service';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const errors = inject(ApiErrorService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const detail =
        typeof err.error?.detail === 'string'
          ? err.error.detail
          : typeof err.error?.title === 'string'
            ? err.error.title
            : 'A request failed. Please try again.';
      errors.set(detail);
      return throwError(() => err);
    }),
  );
};