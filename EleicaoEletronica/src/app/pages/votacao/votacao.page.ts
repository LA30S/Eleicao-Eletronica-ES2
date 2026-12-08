import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import type { OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonRadio,
  IonRadioGroup,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { CARGOS_DISPONIVEIS, type Candidato, type Cargo, type Eleicao } from '../../core/models/api.models';
import { VotoService } from '../../core/services/voto.service';

@Component({
  selector: 'app-votacao',
  templateUrl: './votacao.page.html',
  styleUrls: ['./votacao.page.scss'],
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonRadio,
    IonRadioGroup,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class VotacaoPage implements OnInit {
  private readonly votoService = inject(VotoService);
  private readonly toastCtrl = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly cargos = CARGOS_DISPONIVEIS.filter((cargo) => cargo.valor !== 'A definir');
  eleicoes: Eleicao[] = [];
  candidatos: Candidato[] = [];
  eleicaoId = '';
  cargo: Cargo = 'Presidente da República';
  numeroSelecionado: number | null = null;
  carregando = true;
  carregandoCandidatos = false;
  enviando = false;
  mensagem = '';
  erro = '';

  get eleicoesAbertas(): Eleicao[] {
    return this.eleicoes.filter((eleicao) => eleicao.situacao === 'ABERTA');
  }

  ngOnInit(): void {
    this.votoService.listarEleicoesDisponiveis().subscribe({
      next: (eleicoes) => {
        this.eleicoes = eleicoes;
        this.eleicaoId = this.eleicoesAbertas[0]?._id ?? '';
        this.carregando = false;
        this.cdr.detectChanges();
        if (this.eleicaoId) this.carregarCandidatos();
      },
      error: (erro) => {
        this.carregando = false;
        this.erro = erro.error?.erro || 'Não foi possível carregar as eleições.';
        this.cdr.detectChanges();
      },
    });
  }

  carregarCandidatos(): void {
    this.candidatos = [];
    this.numeroSelecionado = null;
    if (!this.eleicaoId) return;

    this.carregandoCandidatos = true;
    this.votoService.listarCandidatosPorCargo(this.eleicaoId, this.cargo).subscribe({
      next: (candidatos) => {
        this.candidatos = candidatos;
        this.carregandoCandidatos = false;
        this.cdr.detectChanges();
      },
      error: (erro) => {
        this.carregandoCandidatos = false;
        this.erro = erro.error?.erro || 'Não foi possível carregar os candidatos.';
        this.cdr.detectChanges();
      },
    });
  }

  confirmarVoto(): void {
    if (!this.eleicaoId || this.numeroSelecionado === null) return;

    this.enviando = true;
    this.mensagem = '';
    this.erro = '';
    this.votoService.registrarVoto({
      eleicaoId: this.eleicaoId,
      cargo: this.cargo,
      numCandidato: this.numeroSelecionado,
    }).subscribe({
      next: async (resposta) => {
        this.enviando = false;
        this.mensagem = resposta.mensagem;
        this.numeroSelecionado = null;
        this.cdr.detectChanges();
        await this.exibirMensagem(resposta.mensagem);
      },
      error: async (erro) => {
        this.enviando = false;
        this.erro = erro.error?.erro || 'Não foi possível registrar o voto.';
        this.cdr.detectChanges();
        await this.exibirMensagem(this.erro);
      },
    });
  }

  private async exibirMensagem(texto: string): Promise<void> {
    const toast = await this.toastCtrl.create({ message: texto, duration: 2800, position: 'bottom' });
    await toast.present();
  }
}
