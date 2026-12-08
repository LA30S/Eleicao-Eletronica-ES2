import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ToastController
} from '@ionic/angular';
import { CARGOS_DISPONIVEIS, Cargo, Perfil, UsuarioAutenticado } from '../../core/models/api.models';
import { UsuarioService } from '../../core/services/usuario.service';

@Component({
  selector: 'app-visualizar-usuario',
  templateUrl: './visualizar-usuario.page.html',
  styleUrls: ['./visualizar-usuario.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonBackButton,
    IonBadge,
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
export class VisualizarUsuarioPage implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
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
        const msg = err?.error?.erro || 'Erro ao carregar cadastros.';
        const toast = await this.toastCtrl.create({
          message: msg,
          duration: 2500,
          position: 'bottom'
        });
        await toast.present();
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
}
