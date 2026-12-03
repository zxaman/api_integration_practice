import { HttpInterceptorFn } from '@angular/common/http';

/**
 * Functional Angular HttpInterceptor that automatically attaches
 * the JWT Bearer token from localStorage to outgoing API requests.
 *
 * Register in app.config.ts:
 *   provideHttpClient(withInterceptors([authInterceptor]))
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('taskflow_token');
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
  return next(req);
};
