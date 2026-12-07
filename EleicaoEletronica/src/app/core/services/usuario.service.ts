import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CadastrarUsuarioRequest, EditarUsuarioRequest, Perfil, UsuarioAutenticado } from '../models/api.models';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);

  private get headers(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.token}`
    });
  }

  //  Prefixo de rota
  private getRotaBase(perfil: Perfil): string {
    const rotas: Record<Perfil, string> = {
      ELEITOR: `${environment.apiUrl}/usuario`,       
      CANDIDATO: `${environment.apiUrl}/candidatos`,  
      CHEFE: `${environment.apiUrl}/chefe`          
    };
    return rotas[perfil];
  }

 cadastrar(dados: CadastrarUsuarioRequest): Observable<UsuarioAutenticado> {
    const { codigoAcesso, ...resto } = dados;
    const payloadBackend = {
      ...resto,
      login: codigoAcesso
    };

    return this.http.post<UsuarioAutenticado>(
      this.getRotaBase(dados.perfil),
      payloadBackend,
      { headers: this.headers }
    );
  }

  listar(perfil: Perfil): Observable<UsuarioAutenticado[]> {
    return this.http.get<UsuarioAutenticado[]>(
      this.getRotaBase(perfil),
      { headers: this.headers }
    );
  }

 editar(perfil: Perfil, id: string, dados: EditarUsuarioRequest): Observable<UsuarioAutenticado> {
    const { codigoAcesso, ...resto } = dados;
    const payloadBackend: any = { ...resto };

    if (codigoAcesso) {
      payloadBackend.login = codigoAcesso;
    }

    return this.http.put<UsuarioAutenticado>(
      `${this.getRotaBase(perfil)}/${id}`,
      payloadBackend,
      { headers: this.headers }
    );
  }

  excluir(perfil: Perfil, id: string): Observable<{ mensagem: string }> {
    return this.http.delete<{ mensagem: string }>(
      `${this.getRotaBase(perfil)}/${id}`,
      { headers: this.headers }
    );
  }
}