import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const eleitorGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return auth.estaAutenticado && auth.usuario?.perfil === 'ELEITOR'
    ? true
    : router.createUrlTree(['/dashboard']);
};
