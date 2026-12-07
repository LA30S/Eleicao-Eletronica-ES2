import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular';
import { CARGOS_DISPONIVEIS, Cargo, Perfil, UsuarioAutenticado } from '../../core/models/api.models';
import { UsuarioService } from '../../core/services/usuario.service';

@Component({
  selector: 'app-excluir-usuario',
  templateUrl: './excluir-usuario.page.html',
  styleUrls: ['./excluir-usuario.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTitle,
    IonToolbar
  ]
})
export class ExcluirUsuarioPage implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly alertCtrl = inject(AlertController);
  private readonly toastCtrl = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly cargos = CARGOS_DISPONIVEIS;

  perfilSelecionado: Perfil = 'ELEITOR';
  termoBusca = '';
  cargoFiltro: Cargo | '' = '';
  usuarios: UsuarioAutenticado[] = [];
  carregando = false;

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  trocarPerfil(): void {
    this.termoBusca = '';
    this.cargoFiltro = '';
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.carregando = true;
    this.usuarios = [];

    this.usuarioService.listar(this.perfilSelecionado).subscribe({
      next: (lista) => {
        this.usuarios = lista;
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: async (err) => {
        this.carregando = false;
        this.cdr.detectChanges();
        await this.exibirMensagem(err?.error?.erro || 'Erro ao carregar usuários.');
      }
    });
  }

  get usuariosFiltrados(): UsuarioAutenticado[] {
    const termo = this.termoBusca.trim().toLowerCase();

    return this.usuarios.filter((u) => {
      if (this.perfilSelecionado === 'CANDIDATO' && this.cargoFiltro && u.cargo !== this.cargoFiltro) {
        return false;
      }

      if (!termo) return true;

      return (
        u.nome?.toLowerCase().includes(termo) ||
        u.id?.toLowerCase().includes(termo) ||
        u.partido?.toLowerCase().includes(termo) ||
        String(u.numero ?? '').includes(termo)
      );
    });
  }

  getNomeCargo(valor?: string): string {
    return this.cargos.find((c) => c.valor === valor)?.label || valor || '';
  }

  async confirmarExclusao(usuario: UsuarioAutenticado): Promise<void> {
    const idBanco = usuario._id || usuario.id;
    if (!idBanco) {
      await this.exibirMensagem('ID do usuário não encontrado.');
      return;
    }

    const alerta = await this.alertCtrl.create({
      header: 'Confirmar Exclusão',
      message: `Deseja realmente excluir <strong>${usuario.nome}</strong>? Essa ação não pode ser desfeita.`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => {
            this.executarExclusao(idBanco);
          }
        }
      ]
    });

    await alerta.present();
  }

  private executarExclusao(id: string): void {
    this.usuarioService.excluir(this.perfilSelecionado, id).subscribe({
      next: async (resposta) => {
        await this.exibirMensagem(resposta?.mensagem || 'Cadastro excluído com sucesso!');
        this.carregarUsuarios();
      },
      error: async (err) => {
        this.cdr.detectChanges();
        await this.exibirMensagem(err?.error?.erro || 'Erro ao excluir cadastro.');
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