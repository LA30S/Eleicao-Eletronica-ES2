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
  selector: 'app-cadastrar-usuario',
  templateUrl: './cadastrar-usuario.page.html',
  styleUrls: ['./cadastrar-usuario.page.scss'],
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
export class CadastrarUsuarioPage implements OnInit {
  private readonly router = inject(Router);

  constructor() {}

  ngOnInit() {}

  cadastrarEleitor() {
    this.router.navigateByUrl('/cadastrar-eleitor');
  }
}
