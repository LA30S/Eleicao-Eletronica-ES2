export type Perfil = 'CHEFE' | 'ELEITOR' | 'CANDIDATO';

export interface UsuarioAutenticado {
  id: string;
  nome: string;
  perfil: Perfil;
  votou?: boolean;
  cargo?: string;
  numero?: number;
  eleicaoId?: string;
}

export interface LoginResponse {
  token: string;
  usuario: UsuarioAutenticado;
}

export interface ApiErro {
  erro?: string;
  message?: string;
}

export interface Eleicao {
  _id: string;
  data: string;
  turno: 1 | 2;
  abertura: string;
  encerramento: string;
  situacao: 'AGENDADA' | 'ABERTA' | 'ENCERRADA';
}
