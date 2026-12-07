import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton
} from '@ionic/angular';

import { CadastroUsuarioComponent } from '../../components/cadastro/cadastro.component';

@Component({
  selector: 'app-cadastrar-eleitor',
  templateUrl: './cadastrar-eleitor.page.html',
  styleUrls: ['./cadastrar-eleitor.page.scss'],
   imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    CadastroUsuarioComponent
  ],
})

export class CadastrarEleitorPage  {
  private readonly router = inject(Router);
  onCadastroConcluido(): void {
  
    void this.router.navigateByUrl('/cadastrar-usuario');
    }
}
