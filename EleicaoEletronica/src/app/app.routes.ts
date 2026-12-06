import type { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/dashboard/dashboard.page').then((m) => m.DashboardPage),
  },
  {
    path: 'gerenciar-usuarios',
    loadComponent: () =>
      import('./pages/gerenciar-usuarios/gerenciar-usuarios.page').then((m) => m.GerenciarUsuariosPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'cadastrar-usuario',
    loadComponent: () => import('./pages/cadastrar-usuario/cadastrar-usuario.page').then((m) => m.CadastrarUsuarioPage),
  },
  {
    path: 'cadastrar-eleitor',
    loadComponent: () => import('./pages/cadastrar-eleitor/cadastrar-eleitor.page').then((m) => m.CadastrarEleitorPage),
  },
];
