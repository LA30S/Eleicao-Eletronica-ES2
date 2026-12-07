import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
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
import { CARGOS_DISPONIVEIS, CadastrarUsuarioRequest, Perfil, Cargo } from '../../core/models/api.models';
import { UsuarioService } from '../../core/services/usuario.service';

@Component({
  selector: 'app-cadastro-usuario',
  templateUrl: './cadastro.component.html',
  styleUrls: ['./cadastro.component.scss'],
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
export class CadastroUsuarioComponent implements OnInit {
  private readonly toastCtrl = inject(ToastController);
  private readonly usuarioService = inject(UsuarioService);
  readonly cargos = CARGOS_DISPONIVEIS;

  // Define o tipo de perfil
  @Input() perfilFixo?: Perfil;

  // Avisa a página onde o componente está quando o cadastro terminar
  @Output() cadastroConcluido = new EventEmitter<void>();

  form = {
    nome: '',
    codigoAcesso: '',
    senha: '',
    perfil: 'ELEITOR' as Perfil,
     cargo: '' as Cargo | '',
    numero: null as number | null,
    partido: '',
  };

  carregando = false;

  ngOnInit(): void {
    if (this.perfilFixo) {
      this.form.perfil = this.perfilFixo;
    }
  }

  async salvar(): Promise<void> {
    if (!this.form.nome || !this.form.codigoAcesso || !this.form.senha) {
      await this.exibirMensagem('Preencha nome, código de acesso e senha.');
      return;
    }

       if (
      this.form.perfil === 'CANDIDATO' &&
      (!this.form.cargo.trim() || !this.form.numero || !this.form.partido.trim())
    ) {
      await this.exibirMensagem('Informe o cargo, o número e o partido do candidato.');
      return;
    }

    

    const payload = this.montarPayload();
    this.carregando = true;

    this.usuarioService.cadastrar(payload).subscribe({
      next: async () => {
        this.carregando = false;
        await this.exibirMensagem('Cadastro realizado com sucesso!');
        this.limparFormulario();
        this.cadastroConcluido.emit();
      },
      error: async (err) => {
        this.carregando = false;
        const msg = err?.error?.erro || err?.error?.message || 'Erro ao realizar cadastro.';
        await this.exibirMensagem(msg);
      }
    });
  }
  private montarPayload(): CadastrarUsuarioRequest {
    const base = {
      nome: this.form.nome.trim(),
      codigoAcesso: this.form.codigoAcesso.trim(),
      senha: this.form.senha
    };

    if (this.form.perfil === 'CANDIDATO') {
      return {
        ...base,
        perfil: 'CANDIDATO',
        cargo: this.form.cargo as Cargo,
        numero: Number(this.form.numero),
        partido: this.form.partido.trim(),
      };
    }

    if (this.form.perfil === 'CHEFE') {
      return {
        ...base,
        perfil: 'CHEFE'
      };
    }

    return {
      ...base,
      perfil: 'ELEITOR'
    };
  }

  private limparFormulario(): void {
    this.form = {
      nome: '',
      codigoAcesso: '',
      senha: '',
      perfil: this.perfilFixo ?? 'ELEITOR',
      cargo: '' as Cargo | '',
      numero: null,
      partido: ''
    };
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

// Mantém compatibilidade com o nome usado pelo teste e por integrações antigas.
export { CadastroUsuarioComponent as CadastroComponent };
