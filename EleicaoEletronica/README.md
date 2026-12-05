# Front-end da Eleição Eletrônica

Aplicativo mobile construído com Ionic e Angular para consumir a API do sistema de simulação de eleição eletrônica.

## Objetivo desta primeira etapa

Esta etapa estabelece a fundação do aplicativo antes da implementação das operações de cada perfil. Ela já contém:

- tela de login integrada à rota real `POST /api/usuario/login`;
- armazenamento local do token JWT e dos dados do usuário autenticado;
- interceptor que envia `Authorization: Bearer <token>` nas requisições protegidas;
- guarda de rota para impedir acesso ao painel sem autenticação;
- painel inicial com conteúdo diferente para Chefe, Eleitor e Candidato;
- tratamento visual de carregamento, credenciais inválidas e falha de comunicação;
- configuração centralizada da URL da API nos ambientes Angular;
- documentação desta estrutura e dos próximos módulos.

Não há dados mockados. Os cards do painel são apenas a navegação inicial: os botões permanecem desabilitados até que as telas correspondentes sejam implementadas e ligadas aos serviços da API.

## Como executar

Na pasta `EleicaoEletronica`:

```bash
npm install
npm start
```

O aplicativo fica disponível em `http://localhost:4200`. Para o login funcionar, o backend deve estar disponível em `http://localhost:3000` e o MongoDB precisa estar conectado.

Para testar em um celular físico, altere `apiUrl` nos arquivos de ambiente para o IP da máquina na rede local. `localhost` no celular aponta para o próprio celular, não para o computador que executa o backend.

## Organização adotada

```text
src/app
├── core
│   ├── guards              # regras de entrada nas rotas protegidas
│   ├── interceptors        # autenticação automática das requisições
│   ├── models              # contratos TypeScript da API
│   └── services             # autenticação e, depois, serviços de domínio
├── home                    # entrada e autenticação
└── pages
    └── dashboard           # painel inicial conforme o perfil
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
| Votação | `VotoService` | `GET /api/voto/candidatos`, `POST /api/voto` |
| Acompanhamento | `VotoService` | `GET /api/voto/acompanhamento/:eleicaoId` |
| Resultado | `VotoService` | `GET /api/voto/resultado/:eleicaoId` |

## Próximas etapas

1. Criar um `ApiErrorService` ou interceptor de erros para padronizar mensagens de 401, 403, 404 e falhas de rede.
2. Criar `EleicaoService`, `UsuarioService`, `CandidatoService` e `VotoService` com chamadas tipadas.
3. Implementar o shell de navegação e as páginas administrativas do Chefe.
4. Implementar o fluxo do Eleitor: seleção da eleição, candidatos por cargo, confirmação de voto e acompanhamento.
5. Implementar o acompanhamento restrito do Candidato e os resultados finais.
6. Adicionar tela de integrantes do grupo, testes unitários dos serviços/guards e testes E2E dos três perfis.
7. Ajustar `apiUrl` para a rede local e gerar o APK com Capacitor.

## Regras de UX que devem permanecer

- nunca esconder silenciosamente uma falha da API;
- mostrar carregamento enquanto uma requisição estiver em andamento;
- impedir envio de formulários inválidos;
- confirmar ações irreversíveis, como exclusão e confirmação do voto;
- não exibir `qtdVotos` na tela de seleção de candidatos do Eleitor;
- respeitar no front-end as permissões do perfil, sem tratar isso como substituto da autorização do backend;
- informar quando não houver dados, em vez de deixar uma tela vazia sem explicação.
