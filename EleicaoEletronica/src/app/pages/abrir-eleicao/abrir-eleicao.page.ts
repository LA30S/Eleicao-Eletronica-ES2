import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular';
import { forkJoin } from 'rxjs';
import {
  CARGOS_DISPONIVEIS,
  Cargo,
  Eleicao,
  UsuarioAutenticado
} from '../../core/models/api.models';
import { EleicaoService } from '../../core/services/eleicao.service';
import { UsuarioService } from '../../core/services/usuario.service';

@Component({
  selector: 'app-abrir-eleicao',
  templateUrl: './abrir-eleicao.page.html',
  styleUrls: ['./abrir-eleicao.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonCheckbox,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTitle,
    IonToolbar
  ]
})
export class AbrirEleicaoPage implements OnInit {
  private readonly eleicaoService = inject(EleicaoService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly cargos = CARGOS_DISPONIVEIS;

  eleicoesAgendadas: Eleicao[] = [];
  candidatos: UsuarioAutenticado[] = [];
  carregando = false;
  salvandoCandidatos = false;

  eleicaoSelecionadaParaChapa: Eleicao | null = null;
  cargoFiltroChapa: Cargo | '' = '';
  candidatosSelecionadosIds = new Set<string>();

  ngOnInit(): void {
    this.carregarDados();
  }

  private getEleicaoIdDoCandidato(cand: UsuarioAutenticado): string | undefined {
    const raw = cand.eleicao || cand.eleicaoId;
    if (!raw) return undefined;
    return typeof raw === 'object' ? (raw as any)._id : raw;
  }

  carregarDados(): void {
    this.carregando = true;
    forkJoin({
      eleicoes: this.eleicaoService.listar(),
      candidatos: this.usuarioService.listar('CANDIDATO')
    }).subscribe({
      next: ({ eleicoes, candidatos }) => {
        this.eleicoesAgendadas = eleicoes.filter((e) => e.situacao === 'AGENDADA');
        this.candidatos = candidatos;
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: async (err) => {
        this.carregando = false;
        this.cdr.detectChanges();
        await this.exibirMensagem(err?.error?.erro || 'Erro ao carregar eleições agendadas.');
      }
    });
  }

  contarCandidatosVinculados(eleicaoId: string): number {
    return this.candidatos.filter(
      (c) => this.getEleicaoIdDoCandidato(c) === eleicaoId
    ).length;
  }

  abrirGerenciarCandidatos(eleicao: Eleicao): void {
    this.eleicaoSelecionadaParaChapa = eleicao;
    this.cargoFiltroChapa = '';
    this.candidatosSelecionadosIds.clear();

    for (const cand of this.candidatos) {
      const idCand = cand._id || cand.id;
      const eleicaoDoCand = this.getEleicaoIdDoCandidato(cand);
      if (idCand && eleicaoDoCand === eleicao._id) {
        this.candidatosSelecionadosIds.add(idCand);
      }
    }
  }

  fecharGerenciarCandidatos(): void {
    this.eleicaoSelecionadaParaChapa = null;
    this.candidatosSelecionadosIds.clear();
  }

  get candidatosFiltradosChapa(): UsuarioAutenticado[] {
    if (!this.cargoFiltroChapa) return this.candidatos;
    return this.candidatos.filter((c) => c.cargo === this.cargoFiltroChapa);
  }

  isCandidatoMarcado(candidato: UsuarioAutenticado): boolean {
    const id = candidato._id || candidato.id;
    return id ? this.candidatosSelecionadosIds.has(id) : false;
  }

  alternarCandidato(candidato: UsuarioAutenticado, marcado: boolean): void {
    const id = candidato._id || candidato.id;
    if (!id) return;

    if (marcado) {
      this.candidatosSelecionadosIds.add(id);
    } else {
      this.candidatosSelecionadosIds.delete(id);
    }
  }

  async salvarCandidatosDaEleicao(): Promise<void> {
    if (!this.eleicaoSelecionadaParaChapa) return;

    const eleicaoId = this.eleicaoSelecionadaParaChapa._id;
    const requisicoes = [];

    for (const cand of this.candidatos) {
      const candId = cand._id || cand.id;
      if (!candId) continue;

      const estaMarcado = this.candidatosSelecionadosIds.has(candId);
      const eleicaoAtual = this.getEleicaoIdDoCandidato(cand);

      if (estaMarcado && eleicaoAtual !== eleicaoId) {
        requisicoes.push(this.eleicaoService.vincularCandidato(candId, eleicaoId));
      } else if (!estaMarcado && eleicaoAtual === eleicaoId) {
        requisicoes.push(this.eleicaoService.vincularCandidato(candId, undefined));
      }
    }

    if (requisicoes.length === 0) {
      await this.exibirMensagem('Nenhuma alteração realizada nos candidatos.');
      this.fecharGerenciarCandidatos();
      return;
    }

    this.salvandoCandidatos = true;
    forkJoin(requisicoes).subscribe({
      next: async () => {
        this.salvandoCandidatos = false;
        this.cdr.detectChanges();
        await this.exibirMensagem('Candidatos vinculados com sucesso');
        this.fecharGerenciarCandidatos();
        this.carregarDados();
      },
      error: async (err) => {
        this.salvandoCandidatos = false;
        this.cdr.detectChanges();
        await this.exibirMensagem(err?.error?.erro || 'Erro ao vincular candidatos.');
      }
    });
  }

  async confirmarAbertura(eleicao: Eleicao): Promise<void> {
    const total = this.contarCandidatosVinculados(eleicao._id);
    const alerta = await this.alertCtrl.create({
      header: 'Abrir Votação',
      message: `Deseja abrir a votação do ${eleicao.turno}º turno com ${total} candidato(s) vinculado(s)? Os eleitores poderão começar a votar imediatamente.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Abrir Eleição',
          handler: () => {
            this.executarAbertura(eleicao._id);
          }
        }
      ]
    });

    await alerta.present();
  }

  private executarAbertura(id: string): void {
    this.eleicaoService.abrir(id).subscribe({
      next: async (res) => {
        await this.exibirMensagem(res.mensagem || 'Eleição aberta com sucesso!');
        this.carregarDados();
      },
      error: async (err) => {
        await this.exibirMensagem(err?.error?.erro || 'Erro ao abrir eleição.');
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