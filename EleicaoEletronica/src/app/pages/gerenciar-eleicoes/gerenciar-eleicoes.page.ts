import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar
} from '@ionic/angular';

@Component({
  selector: 'app-gerenciar-eleicoes',
  templateUrl: './gerenciar-eleicoes.page.html',
  styleUrls: ['./gerenciar-eleicoes.page.scss'],
  standalone: true,
  imports: [
    IonBackButton,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar
  ]
})
export class GerenciarEleicoesPage {
  private readonly router = inject(Router);

  irParaCadastrar(): void {
    void this.router.navigateByUrl('/cadastrar-eleicao');
  }

  irParaAbrir(): void {
    void this.router.navigateByUrl('/abrir-eleicao');
  }

  irParaEncerrar(): void {
    void this.router.navigateByUrl('/encerrar-eleicao');
  }
}