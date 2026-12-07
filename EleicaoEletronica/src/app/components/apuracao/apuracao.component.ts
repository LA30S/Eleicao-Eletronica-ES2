import { ChangeDetectorRef, Component, Input, OnChanges, OnDestroy, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription, interval } from 'rxjs';
import {
  IonBadge,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  ToastController
} from '@ionic/angular';
import { Cargo, Eleicao } from '../../core/models/api.models';
import {
  EvolucaoCandidato,
  ResultadoCargoGrupo,
  ResultadoFinalResponse,
  VotoService
} from '../../core/services/voto.service';

@Component({
  selector: 'app-apuracao',
  templateUrl: './apuracao.component.html',
  styleUrls: ['./apuracao.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonBadge,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonItem,
    IonLabel,
    IonList,
    IonSpinner
  ]
})
export class ApuracaoEleicaoComponent implements OnChanges, OnDestroy {
  private readonly votoService = inject(VotoService);
  private readonly toastCtrl = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);

  @Input({ required: true }) eleicao!: Eleicao;
  @Input() cargoRestrito?: Cargo; // Quando preenchido (perfil CANDIDATO), filtra apenas este cargo

  evolucaoParcial: EvolucaoCandidato[] = [];
  resultadoFinal: ResultadoFinalResponse | null = null;
  carregando = false;

  private pollingSub?: Subscription;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['eleicao'] && this.eleicao) {
      this.pararAtualizacaoAutomatica();
      this.evolucaoParcial = [];
      this.resultadoFinal = null;
      this.buscarDados(true);

      if (this.eleicao.situacao === 'ABERTA') {
        this.iniciarAtualizacaoAutomatica();
      }
    }
  }

  ngOnDestroy(): void {
    this.pararAtualizacaoAutomatica();
  }

  get cargosParciais(): string[] {
    const lista = this.cargoRestrito
      ? this.evolucaoParcial.filter((c) => c.cargo === this.cargoRestrito)
      : this.evolucaoParcial;
    return Array.from(new Set(lista.map((c) => c.cargo)));
  }

  get cargosFinais(): { cargo: string; grupo: ResultadoCargoGrupo }[] {
    if (!this.resultadoFinal?.resultados) return [];

    return Object.entries(this.resultadoFinal.resultados)
      .filter(([cargo]) => !this.cargoRestrito || cargo === this.cargoRestrito)
      .map(([cargo, grupo]) => ({
        cargo,
        grupo: {
          ...grupo,
          candidatos: [...grupo.candidatos].sort((a, b) => b.votos - a.votos)
        }
      }));
  }

  candidatosPorCargoParcial(cargo: string): EvolucaoCandidato[] {
    return this.evolucaoParcial
      .filter((c) => c.cargo === cargo)
      .sort((a, b) => b.votos - a.votos);
  }

  private iniciarAtualizacaoAutomatica(): void {
    this.pollingSub = interval(3000).subscribe(() => {
      if (this.eleicao?.situacao === 'ABERTA' && !this.carregando) {
        this.buscarDados(false);
      }
    });
  }

  private pararAtualizacaoAutomatica(): void {
    this.pollingSub?.unsubscribe();
    this.pollingSub = undefined;
  }

  private buscarDados(exibirSpinner: boolean): void {
    if (!this.eleicao) return;
    if (exibirSpinner) this.carregando = true;

    if (this.eleicao.situacao === 'ABERTA') {
      this.votoService.acompanharVotacao(this.eleicao._id).subscribe({
        next: (res) => {
          this.evolucaoParcial = res.evolucao;
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: async (err) => {
          this.carregando = false;
          this.cdr.detectChanges();
          if (exibirSpinner) {
            await this.exibirMensagem(err?.error?.erro || 'Erro ao acompanhar votação.');
          }
        }
      });
    } else if (this.eleicao.situacao === 'ENCERRADA') {
      this.votoService.consultarResultadoFinal(this.eleicao._id).subscribe({
        next: (res) => {
          this.resultadoFinal = res;
          this.carregando = false;
          this.cdr.detectChanges();
        },
        error: async (err) => {
          this.carregando = false;
          this.cdr.detectChanges();
          if (exibirSpinner) {
            await this.exibirMensagem(err?.error?.erro || 'Erro ao carregar resultado final.');
          }
        }
      });
    }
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