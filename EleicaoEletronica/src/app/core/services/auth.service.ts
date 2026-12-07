import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap, timeout } from 'rxjs';
import type { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { LoginResponse, UsuarioAutenticado } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly storageToken = 'eleicao_token';
  private readonly storageUser = 'eleicao_usuario';

  login(codigoAcesso: string, senha: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/usuario/login`, { codigoAcesso, senha })
      .pipe(
        timeout({ first: 10000 }),
        tap((resposta) => this.salvarSessao(resposta)),
      );
  }

  logout(): void {
    localStorage.removeItem(this.storageToken);
    localStorage.removeItem(this.storageUser);
    void this.router.navigateByUrl('/home');
  }

  get token(): string | null {
    return localStorage.getItem(this.storageToken);
  }

  get usuario(): UsuarioAutenticado | null {
    const valor = localStorage.getItem(this.storageUser);
    if (!valor) return null;

    try {
      return JSON.parse(valor) as UsuarioAutenticado;
    } catch {
      this.logout();
      return null;
    }
  }

  get estaAutenticado(): boolean {
    return Boolean(this.token && this.usuario);
  }

  private salvarSessao(resposta: LoginResponse): void {
    localStorage.setItem(this.storageToken, resposta.token);
    localStorage.setItem(this.storageUser, JSON.stringify(resposta.usuario));
  }
}
