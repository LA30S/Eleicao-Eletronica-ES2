import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AlertController,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular';
import { forkJoin } from 'rxjs';
import { Eleicao, UsuarioAutenticado } from '../../core/models/api.models';
import { EleicaoService } from '../../core/services/eleicao.service';
import { UsuarioService } from '../../core/services/usuario.service';

@Component({
  selector: 'app-encerrar-eleicao',
  templateUrl: './encerrar-eleicao.page.html',
  styleUrls: ['./encerrar-eleicao.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonSpinner,
    IonTitle,
    IonToolbar
  ]
})
export class EncerrarEleicaoPage implements OnInit {
  private readonly eleicaoService = inject(EleicaoService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);

  eleicoesAbertas: Eleicao[] = [];
  candidatos: UsuarioAutenticado[] = [];
  carregando = false;

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando = true;
    forkJoin({
      eleicoes: this.eleicaoService.listar(),
      candidatos: this.usuarioService.listar('CANDIDATO')
    }).subscribe({
      next: ({ eleicoes, candidatos }) => {
        this.eleicoesAbertas = eleicoes.filter((e) => e.situacao === 'ABERTA');
        this.candidatos = candidatos;
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: async (err) => {
        this.carregando = false;
        this.cdr.detectChanges();
        await this.exibirMensagem(err?.error?.erro || 'Erro ao carregar eleições abertas.');
      }
    });
  }

  contarCandidatosParticipantes(eleicaoId: string): number {
    return this.candidatos.filter(
      (c) => (c.eleicao || c.eleicaoId) === eleicaoId
    ).length;
  }

  async confirmarEncerramento(eleicao: Eleicao): Promise<void> {
    const alerta = await this.alertCtrl.create({
      header: 'Encerrar Votação',
      message: `Deseja realmente encerrar a votação do ${eleicao.turno}º turno? Nenhum novo voto será aceito após o encerramento.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Encerrar',
          role: 'destructive',
          handler: () => {
            this.executarEncerramento(eleicao._id);
          }
        }
      ]
    });

    await alerta.present();
  }

  private executarEncerramento(id: string): void {
    this.eleicaoService.encerrar(id).subscribe({
      next: async (res) => {
        await this.exibirMensagem(res.mensagem || 'Eleição encerrada com sucesso!');
        this.carregarDados();
      },
      error: async (err) => {
        this.cdr.detectChanges();
        await this.exibirMensagem(err?.error?.erro || 'Erro ao encerrar eleição.');
      }
    });
  }

  private async exibirMensagem(mensagem: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: mensagem,
      duration: 2500,
      position: 'bottom'
    });
    await toast.present();
  }
}