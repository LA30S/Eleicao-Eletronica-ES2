import { Component, inject } from '@angular/core';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { RouterLink } from '@angular/router';
import type { Perfil } from '../../core/models/api.models';
import { AuthService } from '../../core/services/auth.service';

interface Atalho {
  titulo: string;
  descricao: string;
  acao: string;
  rota?: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  imports: [
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonTitle,
    IonToolbar,
    RouterLink,
  ],
})
export class DashboardPage {
  readonly auth = inject(AuthService);

  get perfil(): Perfil | undefined {
    return this.auth.usuario?.perfil;
  }

  get atalhos(): Atalho[] {
    switch (this.perfil) {
      case 'CHEFE':
        return [
          { titulo: 'Eleições', descricao: 'Cadastre, abra e encerre eleições.', acao: 'Acessar', rota:'/gerenciar-eleicoes' },
          { titulo: 'Participantes', descricao: 'Gerencie eleitores e candidatos.', acao: 'Acessar', rota:'/gerenciar-usuarios' },
          { titulo: 'Acompanhamento', descricao: 'Acompanhe votos em tempo real, ou de eleições passadas.', acao: 'Acessar', rota:'/resultados'},
        ];
      case 'CANDIDATO':
        return [
          { titulo: 'Meu acompanhamento', descricao: 'Acompanhe somente o seu cargo e eleição.', acao: 'Acessar', rota: '/resultados' },
        ];
      default:
        return [
          { titulo: 'Votar', descricao: 'Escolha candidatos em uma eleição aberta.', acao: 'Acessar', rota: '/votacao' },
          { titulo: 'Acompanhamento', descricao: 'Acompanhe votos em tempo real, ou de eleições passadas.', acao: 'Acessar', rota: '/resultados' },
        ];
    }
  }

  sair(): void {
    this.auth.logout();
  }
}
