import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular';
import { EleicaoComponent } from '../../components/eleicao/eleicao.component';
import { CadastrarEleicaoRequest } from '../../core/models/api.models';
import { EleicaoService } from '../../core/services/eleicao.service';

@Component({
  selector: 'app-cadastrar-eleicao',
  templateUrl: './cadastrar-eleicao.page.html',
  styleUrls: ['./cadastrar-eleicao.page.scss'],
  standalone: true,
  imports: [
    EleicaoComponent,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar
  ]
})
export class CadastrarEleicaoPage {
  private readonly eleicaoService = inject(EleicaoService);
  private readonly toastCtrl = inject(ToastController);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  salvando = false;

  onSalvarEleicao(dados: CadastrarEleicaoRequest): void {
    this.salvando = true;
    this.eleicaoService.cadastrar(dados).subscribe({
      next: async () => {
        this.salvando = false;
        this.cdr.detectChanges();
        const toast = await this.toastCtrl.create({
          message: 'Eleição cadastrada com sucesso!',
          duration: 2500,
          position: 'bottom'
        });
        await toast.present();
        void this.router.navigateByUrl('/gerenciar-eleicoes');
      },
      error: async (err) => {
        this.salvando = false;
        this.cdr.detectChanges();
        const msg = err?.error?.erro?.includes('duplicate key')
          ? `Já existe uma eleição cadastrada para o ${dados.turno}º turno.`
          : err?.error?.erro || 'Erro ao cadastrar eleição.';
        const toast = await this.toastCtrl.create({
          message: msg,
          duration: 2500,
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }
}