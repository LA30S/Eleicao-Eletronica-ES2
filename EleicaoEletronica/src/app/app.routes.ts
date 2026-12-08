import type { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { chefeGuard } from './core/guards/chefe.guard';
import { eleitorGuard } from './core/guards/eleitor.guard';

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
    canActivate: [chefeGuard],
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
    canActivate: [chefeGuard],
    loadComponent: () => import('./pages/cadastrar-usuario/cadastrar-usuario.page').then((m) => m.CadastrarUsuarioPage),
  },
  {
    path: 'cadastrar-eleitor',
    canActivate: [chefeGuard],
    loadComponent: () => import('./pages/cadastrar-eleitor/cadastrar-eleitor.page').then((m) => m.CadastrarEleitorPage),
  },
  {
    path: 'cadastrar-candidato',
    canActivate: [chefeGuard],
    loadComponent: () =>
      import('./pages/cadastrar-candidato/cadastrar-candidato.page').then((m) => m.CadastrarCandidatoPage),
  },
    {
    path: 'editar-usuario',
    canActivate: [chefeGuard],
    loadComponent: () =>
      import('./pages/editar-usuario/editar-usuario.page').then((m) => m.EditarUsuarioPage),
  },
  {
    path: 'visualizar-usuario',
    canActivate: [chefeGuard],
    loadComponent: () =>
      import('./pages/visualizar-usuario/visualizar-usuario.page').then((m) => m.VisualizarUsuarioPage),
  },
 {
    path: 'excluir-usuario',
    canActivate: [chefeGuard],
    loadComponent: () =>
      import('./pages/excluir-usuario/excluir-usuario.page').then((m) => m.ExcluirUsuarioPage),
  },
   {
    path: 'gerenciar-eleicoes',
    canActivate: [chefeGuard],
    loadComponent: () =>
      import('./pages/gerenciar-eleicoes/gerenciar-eleicoes.page').then((m) => m.GerenciarEleicoesPage),
  },
   {
    path: 'cadastrar-eleicao',
    canActivate: [chefeGuard],
    loadComponent: () =>
      import('./pages/cadastrar-eleicao/cadastrar-eleicao.page').then((m) => m.CadastrarEleicaoPage),
  },
  {
    path: 'abrir-eleicao',
    canActivate: [chefeGuard],
    loadComponent: () =>
      import('./pages/abrir-eleicao/abrir-eleicao.page').then((m) => m.AbrirEleicaoPage),
  },
    {
    path: 'encerrar-eleicao',
    canActivate: [chefeGuard],
    loadComponent: () =>
      import('./pages/encerrar-eleicao/encerrar-eleicao.page').then((m) => m.EncerrarEleicaoPage),
  },
  
    {
    path: 'resultados',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/resultados/resultados.page').then((m) => m.ResultadosPage),
  },
  {
    path: 'votacao',
    canActivate: [eleitorGuard],
    loadComponent: () => import('./pages/votacao/votacao.page').then((m) => m.VotacaoPage),
  },
];
