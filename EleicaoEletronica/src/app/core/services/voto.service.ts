import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Candidato, Cargo, Eleicao, SituacaoEleicao } from '../models/api.models';
import { AuthService } from './auth.service';

export interface RegistrarVotoRequest {
  eleicaoId: string;
  cargo: Cargo;
  numCandidato: number;
}

export interface EvolucaoCandidato {
  candidatoId: string;
  nome: string;
  numero: number;
  partido: string;
  cargo: Cargo;
  votos: number;
}

export interface AcompanhamentoResponse {
  eleicaoId: string;
  situacao: SituacaoEleicao;
  evolucao: EvolucaoCandidato[];
}

export interface ResultadoCandidatoItem {
  nome: string;
  numero: number;
  partido: string;
  cargo: Cargo;
  votos: number;
}

export interface ResultadoCargoGrupo {
  candidatos: ResultadoCandidatoItem[];
  maisVotado: ResultadoCandidatoItem | null;
}

export interface ResultadoFinalResponse {
  eleicao: {
    id: string;
    data: string;
    turno: number;
    situacao: SituacaoEleicao;
  };
  resultados: Record<string, ResultadoCargoGrupo>;
}

@Injectable({ providedIn: 'root' })
export class VotoService {
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);

  private readonly baseUrl = `${environment.apiUrl}/voto`;

  private get headers(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this.authService.token}`
    });
  }

  listarEleicoesDisponiveis(): Observable<Eleicao[]> {
    return this.http.get<Eleicao[]>(`${this.baseUrl}/eleicoes`, { headers: this.headers });
  }

  listarCandidatosPorCargo(eleicaoId: string, cargo: Cargo): Observable<Candidato[]> {
    return this.http.get<Candidato[]>(
      `${this.baseUrl}/candidatos/${eleicaoId}/${encodeURIComponent(cargo)}`, // <-- Plural 'candidatos' igual ao votoRoutes.js
      { headers: this.headers }
    );
  }

  registrarVoto(dados: RegistrarVotoRequest): Observable<{ mensagem: string }> {
    return this.http.post<{ mensagem: string }>(
      this.baseUrl,
      dados,
      { headers: this.headers }
    );
  }

  acompanharVotacao(eleicaoId: string): Observable<AcompanhamentoResponse> {
    return this.http.get<AcompanhamentoResponse>(
      `${this.baseUrl}/acompanhamento/${eleicaoId}`,
      { headers: this.headers }
    );
  }

  consultarResultadoFinal(eleicaoId: string): Observable<ResultadoFinalResponse> {
    return this.http.get<ResultadoFinalResponse>(
      `${this.baseUrl}/resultado/${eleicaoId}`,
      { headers: this.headers }
    );
  }

  listarMinhasEleicoes(): Observable<Eleicao[]> {
    return this.http.get<Eleicao[]>(`${this.baseUrl}/minhas-eleicoes`, { headers: this.headers });
  }
}
