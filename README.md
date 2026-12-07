# KÉ NON — novo frontend

Frontend standalone do **KÉ NON** (Sistema Nacional de Informação da Proteção Social de São Tomé e Príncipe), a consumir a API do backend openIMIS existente. Substitui o microfrontend legado (`openimis-fe_js` + pacotes `fe-*`) e implementa a proposta de redesenho UI/UX.

## Stack

- **Vite + React 19 + TypeScript**, servido em `/front/` (mesmo caminho do frontend antigo)
- **Tailwind CSS v4** — tokens do redesenho em `src/styles/global.css` (`bg-primary`, `text-muted`, `border-line`, …)
- **React Router 7** (data router, com aviso de alterações por guardar)
- **TanStack Query** para dados do servidor
- **GraphQL Codegen** — os tipos de cada query/mutation são gerados a partir do schema real (`schema/kenon.graphql`). Uma query que não exista no backend falha no `npm run codegen`.
- **i18next** — `pt` (padrão), `en`, `fr` em `src/i18n/locales/`
- **MSW** — backend simulado no browser e nos testes, que **executa as queries contra o schema real**

## Começar

```bash
npm install
cp .env.example .env      # VITE_USE_MOCKS=true por omissão
npm run dev               # http://localhost:5173/front/
```

Utilizadores de teste (só com mocks):

| Utilizador | Palavra-passe | Perfil |
|---|---|---|
| `admin` | `admin123` | Administrador, todos os direitos |
| `operador` | `operador123` | Operador distrital (Água Grande): sem eliminar, sem pagamentos |

Ligação de recuperação simulada: `/front/set-password?username=mneto&token=token-de-teste`.

Na consola do browser, `__kenonMock.expireAccessToken()` simula um token expirado (testa a renovação automática) e `__kenonMock.mockConfig.mutationDelayMs = 5000` torna as mutações mais lentas.

### Contra o backend real

```bash
VITE_USE_MOCKS=false KENON_BACKEND_URL=https://<host-dev> npm run dev
```

O Vite faz proxy de `/api` e `/opensearch` para `KENON_BACKEND_URL`, para os cookies JWT ficarem na mesma origem.

## Scripts

| | |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run codegen` | regenera `src/gql/` a partir do schema e valida as queries |
| `npm test` | testes (Vitest + Testing Library + MSW) |
| `npm run typecheck` | TypeScript |
| `npm run lint` | oxlint |
| `npm run build` | codegen + typecheck + build de produção em `dist/` |

## Como está organizado

```
schema/kenon.graphql        schema do backend (gerado da introspection)
src/api/                    cliente GraphQL, mutações assíncronas, journal
src/auth/                   sessão JWT, códigos de direitos (rights.ts)
src/app/                    router, providers, menu (nav.ts: as 13 áreas)
src/layout/                 sidebar, barra superior, pesquisa global, registo de atividades
src/features/<área>/        ecrãs por área (queries.ts + páginas + mapping.ts)
src/ui/                     primitivas (Card, Alert, Dialog, Pagination, ícones…)
src/mocks/                  backend simulado (seed, resolvers, handlers MSW)
src/i18n/                   traduções
```

### Integração com o openIMIS

- **Autenticação**: `tokenAuth` → cookie JWT HttpOnly; `getCsrfToken` → cabeçalho `X-CSRFToken`; `GET /api/core/users/current_user/` → utilizador, perfis, distritos e `rights`. Se o backend responder "não autenticado", o cliente chama `refreshToken` uma vez e repete o pedido; se continuar recusado é falta de direito (ecrã "sem permissão"), não fim de sessão (`src/api/client.ts`).
- **Mutações assíncronas**: cada mutação leva um `clientMutationId`; `runAsyncMutation` faz polling a `mutationLogs` até `status` 2 (sucesso) ou 1 (erro) e regista no Registo de atividades. O objeto criado é lido com `individual(clientMutationId: …)` (`src/api/asyncMutation.ts`).
- **Direitos**: todos os códigos estão em `src/auth/rights.ts`; o menu, as rotas e os botões usam `can('individualDelete')` etc.
- **Localizações**: as mutações recebem o id inteiro legado; o id GraphQL (Relay) é descodificado em `decodeId`.

### A confirmar com o backend

Estes pontos estão isolados num único ficheiro cada, para ser fácil corrigir:

1. Códigos de direitos — `src/auth/rights.ts` (usam os valores padrão do openIMIS 25.04).
2. Chaves do `jsonExt` do indivíduo (sexo, vulgo, n.º de documento, telefone, `csu2026.dob_estimada`) — `src/features/individuals/mapping.ts`.
3. Chaves do `jsonExt` do agregado (pontuação PMT, estado PFV) — `src/features/groups/mapping.ts`.
4. Formato da resposta de `current_user` — `src/auth/session.ts` aceita a forma openIMIS (`i_user`) e a forma plana.
5. `parentLocationLevel` do distrito nos filtros (assumido `1`) — `src/features/common/locations.ts`.

O schema em `schema/kenon.graphql` foi convertido de uma introspection com profundidade limitada: 101 tipos de listas aninhadas ficaram como `TruncatedType` (nenhum é usado pelo frontend). Para atualizar, exportar uma introspection completa e correr o conversor.

## Estado

Feito: login, recuperação e definição de palavra-passe, shell com as 13 áreas filtradas por direitos, pesquisa global (Ctrl/⌘ K), registo de atividades, início com indicadores e gráfico mensal, indivíduos (lista com filtros e paginação no servidor, ficha, inscrever, editar, eliminar, deteção de duplicados), agregados (lista, ficha com composição), perfil e alteração de palavra-passe.

As restantes áreas do menu têm uma página "Em construção" e seguem os padrões já criados.
