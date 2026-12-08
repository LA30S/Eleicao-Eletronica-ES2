import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';

import { AuthService } from '../services/auth.service';

export const chefeGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.estaAutenticado && auth.usuario?.perfil === 'CHEFE') {
    return true;
  }

  return router.createUrlTree(['/home']);
};