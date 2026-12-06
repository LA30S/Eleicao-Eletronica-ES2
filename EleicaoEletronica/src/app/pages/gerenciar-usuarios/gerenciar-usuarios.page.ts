import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonLabel,
  IonCard,
  IonCardHeader,
  IonCardContent
} from '@ionic/angular';

@Component({
  selector: 'app-gerenciar-usuarios',
  templateUrl: './gerenciar-usuarios.page.html',
  styleUrls: ['./gerenciar-usuarios.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    IonButton,
    IonLabel,
    IonCard,
    IonCardHeader,
    IonCardContent
  ],
})
export class GerenciarUsuariosPage implements OnInit {
  private readonly router = inject(Router);
  
  constructor() {}

  ngOnInit() {}

  voltar() {
    this.router.navigateByUrl('/dashboard');
  }

  cadastrarUsuario() {
    this.router.navigateByUrl('/cadastrar-usuario');
  }

}
