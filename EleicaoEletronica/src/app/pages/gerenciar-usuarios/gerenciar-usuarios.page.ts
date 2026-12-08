import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  IonBackButton,
  IonContent,
  IonHeader,
  IonButtons,
  IonTitle,
  IonToolbar,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardContent
} from '@ionic/angular';

@Component({
  selector: 'app-gerenciar-usuarios',
  templateUrl: './gerenciar-usuarios.page.html',
  styleUrls: ['./gerenciar-usuarios.page.scss'],
  imports: [
    IonBackButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
      IonButtons,
    CommonModule,
    FormsModule,
    IonButton,
    IonCard,
    IonCardHeader,
    IonCardContent
  ],
})
export class GerenciarUsuariosPage implements OnInit {
  private readonly router = inject(Router);
  
  constructor() {}

  ngOnInit() {}


  cadastrarUsuario() {
    this.router.navigateByUrl('/cadastrar-usuario');
  }

  editarUsuario() {
    this.router.navigateByUrl('/editar-usuario');
  }
  visualizarUsuario() {
    this.router.navigateByUrl('/visualizar-usuario');
  }
  excluirUsuario() {
    this.router.navigateByUrl('/excluir-usuario');
  }

}
