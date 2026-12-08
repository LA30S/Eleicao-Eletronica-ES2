# Front-end da Eleição Eletrônica

Aplicativo mobile construído com Ionic e Angular para consumir a API do sistema de simulação de eleição eletrônica.

## Objetivo desta primeira etapa

Esta etapa estabelece a fundação do aplicativo antes da implementação das operações de cada perfil. Ela já contém:

- tela de login integrada à rota real `POST /api/usuario/login`;
- armazenamento local do token JWT e dos dados do usuário autenticado;
- interceptor que envia `Authorization: Bearer <token>` nas requisições protegidas;
- guarda de rota para impedir acesso ao painel sem autenticação;
- painel inicial com conteúdo diferente para Chefe, Eleitor e Candidato;
- fluxo do Eleitor para selecionar uma eleição aberta, consultar candidatos por cargo e confirmar voto;
- consulta de acompanhamento e resultado para Eleitores e Candidatos com as restrições do perfil;
- tratamento visual de carregamento, credenciais inválidas e falha de comunicação;
- configuração centralizada da URL da API nos ambientes Angular;
- documentação desta estrutura e dos próximos módulos.

Não há dados mockados. As telas usam os serviços da API e exibem mensagens de carregamento, erro e ausência de dados.

## Como executar

Na pasta `EleicaoEletronica`:

```bash
npm install
npm start
```

O aplicativo fica disponível em `http://localhost:8100`. Para o login funcionar, o backend deve estar disponível em `http://localhost:3000` e o MongoDB precisa estar conectado.

Para testar em um celular físico, altere `apiUrl` nos arquivos de ambiente para o IP da máquina na rede local. `localhost` no celular aponta para o próprio celular, não para o computador que executa o backend.

## Organização adotada

```text
src/app
├── core
│   ├── guards              # regras de entrada nas rotas protegidas
│   ├── interceptors        # autenticação automática das requisições
│   ├── models              # contratos TypeScript da API
│   └── services             # autenticação e serviços de domínio
├── home                    # entrada e autenticação
└── pages
    ├── dashboard           # painel inicial conforme o perfil
    └── votacao             # fluxo de votação do Eleitor
```

### Responsabilidades

`AuthService` concentra login, logout, token e usuário autenticado. Nenhuma página deve manipular diretamente as chaves do `localStorage`.

`authInterceptor` adiciona o JWT às chamadas protegidas e deixa a chamada de login sem token.

`authGuard` protege páginas que exigem sessão. A autorização de operações continua sendo responsabilidade do backend; o front-end apenas orienta a navegação e a experiência do usuário.

`api.models.ts` mantém os tipos que representam a resposta de login e os estados da eleição. Os próximos serviços devem reutilizar esses contratos em vez de espalhar objetos sem tipagem.

## Mapa inicial da API

| Módulo | Serviço front-end planejado | Rotas principais |
| --- | --- | --- |
| Autenticação | `AuthService` | `POST /api/usuario/login` |
| Eleições | `EleicaoService` | `GET /api/eleicao`, `POST /api/eleicao`, `PATCH /api/eleicao/:id/abrir`, `PATCH /api/eleicao/:id/encerrar` |
| Eleitores | `UsuarioService` | `POST`, `GET`, `PUT` e `DELETE /api/usuario` |
| Candidatos | `CandidatoService` | `POST`, `GET`, `PUT` e `DELETE /api/candidatos` |
| Votação | `VotoService` | `GET /api/voto/eleicoes`, `GET /api/voto/candidatos`, `POST /api/voto` |
| Acompanhamento | `VotoService` | `GET /api/voto/acompanhamento/:eleicaoId` |
| Resultado | `VotoService` | `GET /api/voto/resultado/:eleicaoId`, `GET /api/voto/minhas-eleicoes` |

## Credenciais padrão de desenvolvimento

Ao conectar ao MongoDB, o backend cria os registros abaixo se eles ainda não existirem:

| Perfil | Código | Senha |
| --- | --- | --- |
| Chefe | `admin` | `123456` |
| Eleitor | `eleitor` | `123456` |
| Candidato | `candidato` | `123456` |

O candidato padrão é criado sem eleição associada. Para que ele participe de uma votação, o Chefe precisa vinculá-lo a uma eleição agendada pela tela de abertura/gerenciamento.

## Regras de UX que devem permanecer

- Nunca esconder silenciosamente uma falha da API;
- Mostrar carregamento enquanto uma requisição estiver em andamento;
- Impedir envio de formulários inválidos;
- Confirmar ações irreversíveis, como exclusão e confirmação do voto;
- Não exibir `qtdVotos` na tela de seleção de candidatos do Eleitor;
- Respeitar no front-end as permissões do perfil, sem tratar isso como substituto da autorização do backend;
- Informar quando não houver dados, em vez de deixar uma tela vazia sem explicação.

## Guia de uso

Ao abrir o aplicativo, insira suas credenciais para fazer login no sistema. A partir daí, utilize as funcionalidades acessíveis à sua categoria de perfil:

Chefe da Seção
- Eleições: Cadastrar, abrir ou encerrar uma eleição.
- Participantes: Cadastrar, consultar, atualizar ou excluir eleitores e candidatos.
- Acompanhamento: Acompanhar apuração de votos em tempo real, ou consultar resultados de eleições passadas.

Eleitor
- Votar: Registrar votos em candidatos associados a uma eleição aberta.
- Acompanhamento: Acompanhar apuração de votos em tempo real, ou consultar resultados de eleições passadas.

Candidato:
- Meu acompanhamento: Acompanhar apuração de votos atuais ou de eleições passadas (apenas do cargo do candidato).
