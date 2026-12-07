export type Perfil = 'CHEFE' | 'ELEITOR' | 'CANDIDATO';

export interface UsuarioAutenticado {
 id?: string;
  _id?: string;
   login?: string;
  nome: string;
  perfil: Perfil;
  votou?: boolean;
  cargo?: Cargo;
  numero?: number;
  partido?: string;
  eleicao?: string;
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

export interface Candidato {
  _id: string;
  nome: string;
  numero: number;
  cargo: Cargo;
  partido: string;
  eleicao?: string | null;
  qtdVotos?: number;
}
export type SituacaoEleicao = 'AGENDADA' | 'ABERTA' | 'ENCERRADA';

export interface CadastrarEleicaoRequest {
  data: string;
  turno: number;
  abertura: string;
  encerramento: string;
  situacao?: SituacaoEleicao;
}

export interface AlterarStatusEleicaoResponse {
  mensagem: string;
  eleicao: Eleicao;
}


interface BaseCadastroUsuario {
  nome: string;
  codigoAcesso: string;
  senha: string;
}

export interface CadastrarChefeRequest extends BaseCadastroUsuario {
  perfil: 'CHEFE';
}

export interface CadastrarEleitorRequest extends BaseCadastroUsuario {
  perfil: 'ELEITOR';
}

export type Cargo = 'Presidente da República' | 'Governador' | 'Senador' | 'Deputado Federal' | 'Deputado Estadual' | 'A definir';

export const CARGOS_DISPONIVEIS: { valor: Cargo; label: string }[] = [
  { valor: 'Presidente da República', label: 'Presidente da República' },
  { valor: 'Governador', label: 'Governador' },
  { valor: 'Senador', label: 'Senador' },
  { valor: 'Deputado Federal', label: 'Deputado Federal' },
  { valor: 'Deputado Estadual', label: 'Deputado Estadual' },
  { valor: 'A definir', label: 'A definir' }
];

export interface CadastrarCandidatoRequest extends BaseCadastroUsuario {
  perfil: 'CANDIDATO';
  cargo: Cargo;  
  numero: number;
  partido: string;
}



export type CadastrarUsuarioRequest =
  | CadastrarChefeRequest
  | CadastrarEleitorRequest
  | CadastrarCandidatoRequest;

export interface EditarUsuarioRequest {
  nome?: string;
  codigoAcesso?: string;
  senha?: string;
  cargo?: Cargo;
  numero?: number;
  eleicao?: string;
  eleicaoId?: string;
  partido?:string;
}
