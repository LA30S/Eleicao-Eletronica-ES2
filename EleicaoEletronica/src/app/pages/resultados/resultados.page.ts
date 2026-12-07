import { ChangeDetectorRef, Component, OnDestroy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription, interval, map } from 'rxjs';
import {
  IonBackButton,
  IonBadge,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular';
import { ApuracaoEleicaoComponent } from '../../components/apuracao/apuracao.component';
import { Eleicao, type Cargo } from '../../core/models/api.models';
import { EleicaoService } from '../../core/services/eleicao.service';
import { AuthService } from '../../core/services/auth.service';
import { VotoService } from '../../core/services/voto.service';

@Component({
  selector: 'app-resultados',
  templateUrl: './resultados.page.html',
  styleUrls: ['./resultados.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ApuracaoEleicaoComponent,
    IonBackButton,
    IonBadge,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
    IonTitle,
    IonToolbar
  ]
})
export class ResultadosPage implements OnInit, OnDestroy {
  private readonly eleicaoService = inject(EleicaoService);
  private readonly authService = inject(AuthService);
  private readonly votoService = inject(VotoService);
  private readonly toastCtrl = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);

  abaSelecionada: 'ABERTA' | 'ENCERRADA' = 'ABERTA';

  eleicoes: Eleicao[] = [];
  eleicaoSelecionada: Eleicao | null = null;
  carregandoLista = false;

  private pollingListaSub?: Subscription;

  ngOnInit(): void {
    this.carregarEleicoes();
    this.iniciarAtualizacaoLista();
  }

  ngOnDestroy(): void {
    this.pollingListaSub?.unsubscribe();
  }

  get eleicoesFiltradas(): Eleicao[] {
    return this.eleicoes.filter((e) => e.situacao === this.abaSelecionada);
  }

  get cargoRestrito(): Cargo | undefined {
    return this.authService.usuario?.perfil === 'CANDIDATO'
      ? this.authService.usuario?.cargo
      : undefined;
  }

  trocarAba(): void {
    this.fecharDetalhes();
  }

  carregarEleicoes(): void {
    this.carregandoLista = true;
    this.listarEleicoesPorPerfil().subscribe({
      next: (lista) => {
        this.eleicoes = lista;
        const temAberta = lista.some((e) => e.situacao === 'ABERTA');
        if (!temAberta && lista.some((e) => e.situacao === 'ENCERRADA')) {
          this.abaSelecionada = 'ENCERRADA';
        }
        this.carregandoLista = false;
        this.cdr.detectChanges();
      },
      error: async (err) => {
        this.carregandoLista = false;
        this.cdr.detectChanges();
        const toast = await this.toastCtrl.create({
          message: err?.error?.erro || 'Erro ao carregar eleições.',
          duration: 2500,
          position: 'bottom'
        });
        await toast.present();
      }
    });
  }

  abrirApuracao(eleicao: Eleicao): void {
    this.eleicaoSelecionada = eleicao;
  }

  fecharDetalhes(): void {
    this.eleicaoSelecionada = null;
  }

  private iniciarAtualizacaoLista(): void {
    this.pollingListaSub = interval(5000).subscribe(() => {
      if (!this.eleicaoSelecionada && !this.carregandoLista) {
        this.listarEleicoesPorPerfil().subscribe({
          next: (lista) => {
            this.eleicoes = lista;
            this.cdr.detectChanges();
          }
        });
      }
    });
  }

  private listarEleicoesPorPerfil() {
    const usuario = this.authService.usuario;
    if (usuario?.perfil === 'CHEFE') {
      return this.eleicaoService.listar();
    }
    if (usuario?.perfil === 'CANDIDATO' && usuario.eleicaoId) {
      return this.eleicaoService.consultarPorId(usuario.eleicaoId).pipe(map((eleicao) => [eleicao]));
    }
    return this.votoService.listarEleicoesDisponiveis();
  }
}
