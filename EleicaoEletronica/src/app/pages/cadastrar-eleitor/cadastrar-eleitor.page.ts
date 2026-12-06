import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButton,
  IonLabel,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonInput
} from '@ionic/angular';

@Component({
  selector: 'app-cadastrar-eleitor',
  templateUrl: './cadastrar-eleitor.page.html',
  styleUrls: ['./cadastrar-eleitor.page.scss'],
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
    IonCardContent,
    IonInput
  ],
})
export class CadastrarEleitorPage implements OnInit {
  constructor() {}

  ngOnInit() {}
}
