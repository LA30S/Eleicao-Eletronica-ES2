import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonNote,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { finalize } from 'rxjs';

import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    FormsModule,
    IonButton,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonNote,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class HomePage {
  codigoAcesso = '';
  senha = '';
  carregando = false;
  erro = '';

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  fazerLogin(): void {
    if (!this.codigoAcesso.trim() || !this.senha) {
      this.erro = 'Informe o código de acesso e a senha.';
      return;
    }

    this.erro = '';
    this.carregando = true;
    this.auth
      .login(this.codigoAcesso.trim(), this.senha)
      .pipe(
        finalize(() => {
          this.carregando = false;
          this.cdr.detectChanges();
        }),
      )
      .subscribe({
        next: () => void this.router.navigateByUrl('/dashboard'),
        error: (erro) => {
          this.carregando = false;
          this.erro = erro.error?.erro || 'Não foi possível conectar à API. Tente novamente.';
          this.cdr.detectChanges();
        },
      });
  }
}
