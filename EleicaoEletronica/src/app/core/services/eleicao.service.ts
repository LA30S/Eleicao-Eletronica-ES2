import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AlterarStatusEleicaoResponse,
  CadastrarEleicaoRequest,
  Cargo,
  Eleicao,
  UsuarioAutenticado
} from '../models/api.models';
import { AuthService } from './auth.service';
import { UsuarioService } from './usuario.service';

@Injectable({ providedIn: 'root' })
export class EleicaoService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);
  private readonly usuarioService = inject(UsuarioService);
  private readonly baseUrl = `${environment.apiUrl}/eleicao`;

  private get headers(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.token}`
    });
  }

  listar(): Observable<Eleicao[]> {
    return this.http.get<Eleicao[]>(this.baseUrl, { headers: this.headers });
  }

  consultarPorId(id: string): Observable<Eleicao> {
    return this.http.get<Eleicao>(`${this.baseUrl}/${id}`, { headers: this.headers });
  }

  cadastrar(dados: CadastrarEleicaoRequest): Observable<Eleicao> {
    const payload: CadastrarEleicaoRequest = {
      ...dados,
      situacao: dados.situacao ?? 'AGENDADA'
    };
    return this.http.post<Eleicao>(this.baseUrl, payload, { headers: this.headers });
  }

  abrir(id: string): Observable<AlterarStatusEleicaoResponse> {
    return this.http.patch<AlterarStatusEleicaoResponse>(
      `${this.baseUrl}/${id}/abrir`,
      {},
      { headers: this.headers }
    );
  }

  encerrar(id: string): Observable<AlterarStatusEleicaoResponse> {
    return this.http.patch<AlterarStatusEleicaoResponse>(
      `${this.baseUrl}/${id}/encerrar`,
      {},
      { headers: this.headers }
    );
  }

  // Vincula (ou desvincula passando null/undefined) um candidato a uma eleição específica
  vincularCandidato(
    candidatoId: string,
    eleicaoId: string | undefined,
    cargo?: Cargo
  ): Observable<UsuarioAutenticado> {
    const payload: Record<string, unknown> = {
      eleicao: eleicaoId ?? null
    };
    if (cargo) {
      payload['cargo'] = cargo;
    }
    return this.usuarioService.editar('CANDIDATO', candidatoId, payload);
  }
}