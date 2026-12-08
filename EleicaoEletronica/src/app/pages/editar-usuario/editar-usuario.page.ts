import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonLabel,
  IonList,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular';
import { CARGOS_DISPONIVEIS, EditarUsuarioRequest, Perfil, Cargo, UsuarioAutenticado } from '../../core/models/api.models';
import { UsuarioService } from '../../core/services/usuario.service';

@Component({
  selector: 'app-editar-usuario',
  templateUrl: './editar-usuario.page.html',
  styleUrls: ['./editar-usuario.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonSelect,
    IonSelectOption,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
    IonTitle,
    IonToolbar
  ]
})
export class EditarUsuarioPage implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly toastCtrl = inject(ToastController);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly cargos = CARGOS_DISPONIVEIS;

  perfilSelecionado: Perfil = 'ELEITOR';
  termoBusca = '';
  cargoFiltro: Cargo | '' = '';
  usuarios: UsuarioAutenticado[] = [];
  carregando = false;
  salvando = false;

  usuarioEmEdicao: UsuarioAutenticado | null = null;

  form = {
    nome: '',
    codigoAcesso: '',
    senha: '',
    cargo: '' as Cargo | '',
    numero: null as number | null,
    partido: ''
  };

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  trocarPerfil(): void {
    this.termoBusca = '';
    this.cargoFiltro = '';
    this.cancelarEdicao();
    this.carregarUsuarios();
  }

  carregarUsuarios(): void {
    this.carregando = true;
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

  selecionarParaEditar(usuario: UsuarioAutenticado): void {
    this.usuarioEmEdicao = usuario;
    this.form = {
      nome: usuario.nome ?? '',
      codigoAcesso: usuario.login ?? usuario.id ?? '',
      senha: '',
      cargo: (usuario.cargo as Cargo) ?? '',
      numero: usuario.numero ?? null,
      partido: usuario.partido ?? ''
    };
  }

  cancelarEdicao(): void {
    this.usuarioEmEdicao = null;
  }

  async salvarEdicao(): Promise<void> {
    if (!this.usuarioEmEdicao) return;

    const id = this.usuarioEmEdicao._id || this.usuarioEmEdicao.id;
    if (!id) {
      await this.exibirMensagem('ID do usuário não encontrado.');
      return;
    }

    if (!this.form.nome.trim()) {
      await this.exibirMensagem('O nome é obrigatório.');
      return;
    }

    const dadosAtualizados: Partial<EditarUsuarioRequest> = {
      nome: this.form.nome.trim()
    };

    // Só envia o código de acesso se você digitou um novo valor!
    // Se deixar em branco, o backend mantém o código que já estava salvo no banco.
    if (this.form.codigoAcesso.trim()) {
      dadosAtualizados.codigoAcesso = this.form.codigoAcesso.trim();
    }
    if (this.form.senha.trim()) {
      dadosAtualizados.senha = this.form.senha;
    }

    if (this.perfilSelecionado === 'CANDIDATO') {
      if (!this.form.cargo || !this.form.numero || !this.form.partido.trim()) {
        await this.exibirMensagem('Cargo, número e partido são obrigatórios para candidato.');
        return;
      }
      dadosAtualizados.cargo = this.form.cargo as Cargo;
      dadosAtualizados.numero = Number(this.form.numero);
      dadosAtualizados.partido = this.form.partido.trim();
    }

    this.salvando = true;
    this.usuarioService.editar(this.perfilSelecionado, id, dadosAtualizados).subscribe({
      next: async () => {
        this.salvando = false;
        this.cdr.detectChanges();
        await this.exibirMensagem('Cadastro atualizado com sucesso!');
        this.cancelarEdicao();
        this.carregarUsuarios();
      },
      error: async (err) => {
        this.salvando = false;
        this.cdr.detectChanges();
        await this.exibirMensagem(err?.error?.erro || 'Erro ao atualizar cadastro.');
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