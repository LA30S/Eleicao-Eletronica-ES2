import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonInput,
  IonItem,
  IonSelect,
  IonSelectOption,
  ToastController
} from '@ionic/angular';
import { CadastrarEleicaoRequest, Eleicao } from '../../core/models/api.models';

@Component({
  selector: 'app-eleicao',
  templateUrl: './eleicao.component.html',
  styleUrls: ['./eleicao.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonInput,
    IonItem,
    IonSelect,
    IonSelectOption
  ]
})
export class EleicaoComponent implements OnChanges {
  private readonly toastCtrl = inject(ToastController);

  @Input() eleicaoParaEditar: Eleicao | null = null;
  @Input() salvando = false;

  @Output() salvarEleicao = new EventEmitter<CadastrarEleicaoRequest>();
  @Output() cancelarEdicao = new EventEmitter<void>();

  form = {
    data: '',
    turno: 1 as 1 | 2,
    abertura: '08:00',
    encerramento: '17:00'
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['eleicaoParaEditar']) {
      if (this.eleicaoParaEditar) {
        const dataIso = this.eleicaoParaEditar.data
          ? new Date(this.eleicaoParaEditar.data).toISOString().split('T')[0]
          : '';
        this.form = {
          data: dataIso,
          turno: this.eleicaoParaEditar.turno,
          abertura: this.eleicaoParaEditar.abertura,
          encerramento: this.eleicaoParaEditar.encerramento
        };
      } else {
        this.resetar();
      }
    }
  }

  async onSubmit(): Promise<void> {
    if (!this.form.data || !this.form.turno || !this.form.abertura || !this.form.encerramento) {
      const toast = await this.toastCtrl.create({
        message: 'Preencha data, turno, abertura e encerramento.',
        duration: 2500,
        position: 'bottom'
      });
      await toast.present();
      return;
    }

    this.salvarEleicao.emit({
      data: this.form.data,
      turno: Number(this.form.turno) as 1 | 2,
      abertura: this.form.abertura,
      encerramento: this.form.encerramento
    });
  }

  resetar(): void {
    this.form = {
      data: '',
      turno: 1,
      abertura: '08:00',
      encerramento: '17:00'
    };
  }
}