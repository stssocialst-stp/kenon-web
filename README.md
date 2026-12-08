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

### Integração com o backend (confirmado)

Cada ponto está isolado num único ficheiro:

1. Códigos de direitos — `src/auth/rights.ts`. core, individual, grievance, payroll e social_protection usam os códigos padrão do openIMIS 25.04. PEP+ e assiduidade escolar usam os de `openimis-be-pep_plus_py` (pesquisa: `159001`).
2. `jsonExt` do indivíduo — `src/features/individuals/mapping.ts`: `nome`, `vulgo`, `sexo` (M/F), `num_doc_id`, `contacto_telefonico`, `nib`, `distrito` (texto legado do CSU, só como recurso), `csu2026.dob_estimada`, `csu2026.respostas.idade` (idade declarada quando a data é estimada) e `parentesco_por_validar`.
3. `jsonExt` do agregado — `src/features/groups/mapping.ts`: `PMT` e `estado_pfv`, lidos do agregado ou, na falta, da cabeça do agregado. Sem valor, mostra —.
4. `current_user` — `src/auth/session.ts` lê de `i_user` (rights, roles, username, first_name, last_name, language, locations), com recurso à forma plana.
5. `parentLocationLevel`: 0 = Região, 1 = Distrito, 2 = Município, 3 = Aldeia — `src/features/common/locations.ts`.

O schema em `schema/kenon.graphql` foi convertido de uma introspection com profundidade limitada: 101 tipos de listas aninhadas ficaram como `TruncatedType` (nenhum é usado pelo frontend). Para atualizar, exportar uma introspection completa e correr o conversor.

## Estado

Feito:

- Login, recuperação e definição de palavra-passe, shell com as 13 áreas filtradas por direitos, pesquisa global (Ctrl/⌘ K), registo de atividades e perfil.
- Início com indicadores, gráfico mensal e "As minhas tarefas".
- Indivíduos (lista, ficha, inscrever, editar, eliminar, duplicados) e agregados (lista, ficha com composição).
- Planos de benefícios (lista com estados, ficha com beneficiários e histórico).
- Reclamações (lista com pré-visualização, ficha, nova queixa, resolver, comentários).
- Folhas de pagamento (fases, aprovar e rejeitar em lote, ficha com benefícios), ciclos de pagamento, transferências e faturas, tarefas.
- PEP+ (sessões e ficha com progresso, grupos familiares, encaminhamentos, relatórios bimensais) e assiduidade escolar.
- Relatórios (indicadores por distrito e por estado, exportação CSV e impressão para PDF).
- Configuração (índice com todas as entidades; localizações, módulos PEP+, escolas e listas das reclamações em só leitura).

Formulários: planear sessões PEP+ (várias de uma vez, código automático), registar presenças, nova folha de pagamento (assistente em 4 passos) e novo plano de benefícios (com regras de elegibilidade).

Execução (Ferramenta 3) e supervisão (Ferramenta 4) das sessões PEP+.

Ainda por fazer: editar planos; criar e editar na configuração; utilizadores e perfis.

### A confirmar com o backend

- Relatório "Atualização de dados": ainda não tem fonte no servidor.

### Importação em lote

- `/imports` (botão "Importar" em Indivíduos e Agregados, ligação nas Tarefas): envia CSV/XLSX/XLS para `POST /api/individual/import_individuals/` (`file`, `workflow_name`, `workflow_group`, `group_aggregation_column` opcional para criar agregados). Histórico por `individualDataUploadHistory`, atualizado a cada 3 s enquanto há importações a correr.
- No plano, separador "Importações": `POST /api/social_protection/import_beneficiaries/` (`file`, `benefit_plan`, `workflow_name`, `workflow_group`) e histórico por `beneficiaryDataUploadHistory(benefitPlan_Id)`.
- Os fluxos vêm de `workflow(group: "individual" | "socialProtection")`. Os "With Validation" ficam em "Aguarda validação" e a aprovação faz-se nas Tarefas.
- Confirmado em `individual/views.py` e `social_protection/views.py`: campos acima; modelos `GET /api/individual/download_template_file/` e `GET /api/social_protection/download_template_benefit_plan_file/?benefit_plan_uuid=`; linhas com erro `GET /api/<individual|social_protection>/download_invalid_items/?upload_id=`.
- O mock simula os estados (na fila → a processar → concluída / com erros / falhou), valida as colunas `first_name`, `last_name`, `dob` e cria os indivíduos válidos. Não cria agregados nem beneficiários.

### Beneficiários no plano

- No separador Beneficiários do plano: adicionar um indivíduo ou agregado (`createBeneficiary` / `createGroupBeneficiary`) e mudar o estado de um ou vários (`updateBeneficiary` / `updateGroupBeneficiary`, 4 de cada vez, porque o backend não tem mutação em massa). Os que falham (por exemplo, plano cheio) são listados e os outros seguem.
- Direitos confirmados no `social_protection/apps.py`: 170001 consultar, 170002 criar, 170003 modificar (170004 eliminar, não usado).
- Não se adiciona a planos já terminados.

### Limite de 100 registos por pedido

- O servidor tem `RELAY_CONNECTION_MAX_LIMIT = 100`: um `first` acima de 100 é recusado e, sem `first`, o graphene devolve só os primeiros 100. Listas que podem passar disso (escolas, utilizadores PEP+, perfis, permissões de um perfil, tarefas) carregam em páginas de 100 com `fetchAllNodes` (`src/api/fetchAll.ts`).
- As permissões de um perfil vêm de `roleRight(role_Uuid)`, paginado, e não de `role { rights }`.
- O mock aplica o mesmo limite, por isso um `first` acima de 100 falha também em desenvolvimento.

### Perfis e permissões

- `/settings/roles`: lista, criar, modificar, duplicar e eliminar perfis (`role`, `createRole`, `updateRole`, `duplicateRole`, `deleteRole` do core). A matriz de permissões vem de `modulesPermissions`, agrupada por módulo.
- Direitos confirmados no `core/apps.py`: 122001 consultar, 122002 criar, 122003 modificar, 122004 eliminar, 122005 duplicar (122006 `replaceRole`, não usado).
- Perfis de sistema (`isSystem` > 0) não mostram o botão de eliminar.
- `/settings/users`: lista (pesquisa, perfil, distrito, eliminados), criar, modificar e eliminar utilizadores (`users`, `createUser`, `updateUser`, `deleteUser`). Direitos 121701-121704. Envia `userTypes: ["INTERACTIVE"]`; os perfis vão como ids inteiros (id do Relay descodificado).
- O schema não expõe os distritos de um utilizador (`userdistrictSet` é `TruncatedType`), por isso na edição os distritos só são enviados se se marcar "Substituir os distritos". Se o backend expuser essa lista, passa a vir preenchida.

### Escola (prl)

- Alunos (`/school/students`) e Assiduidade escolar (`/school-attendance`) seguem `/front/prl/alunos` e `/front/prl/educationalModule`: lista, criar, ver, modificar e eliminar. Direitos 159061 (gerir) e 159062 (eliminar).
- Novo aluno: ligar a um indivíduo existente (`individualId`) ou criar um novo (nome, apelido, data de nascimento), como na tela antiga.
- Registo de assiduidade: as disciplinas vêm das `disciplinasAssociadas` da classe que o aluno frequenta; limite = `limiteFaltas ?? quantidadeFaltasAceitaveis`.

### Confirmado

- Autoavaliação na execução: o modelo descreve `[{ descricao, avaliacao: 1-5 }]`, mas `validate_execucao_sessao` exige `descricao` e `confirmacao`. Enviamos as três chaves (`confirmacao` = a nota em texto) até se alinhar o validador.
- Listas de práticas e desafios: o pep_plus não tem itens fixos, por isso o formulário deixa escrevê-los. Se houver uma lista oficial da Ferramenta 3/4, entra no formulário.
- Presenças PEP+: `PresencaSessao.familia_id` é texto livre no pep_plus. Usamos o uuid do indivíduo chefe do agregado e "Família <apelido>" como nome.
- Planear sessão: `modulo_id` não passa pelo `convert_ids_in_session_data`, por isso enviamos o id inteiro do módulo; os outros ids vão em Relay.
- Regras de elegibilidade do plano: gravadas em `jsonExt.advanced_criteria.POTENTIAL` no formato `campo__operador__tipo=valor`, como o frontend legado. Os campos disponíveis (PMT, estado_pfv) são os do `jsonExt` do agregado.
- Aprovação de folhas: `resolveTask` com `businessStatus = {"<id do utilizador>": "APPROVED" | "FAILED"}`, como no `openimis-fe-individual_js`.
- PEP+: `sessoesPep(distritoId)` recebe o id inteiro legado do distrito (filtro do django-filter); `gruposFamiliares(distritoId)` recebe o id Relay (`decode_id`).
- Analytics: abre o Superset em `VITE_SUPERSET_URL` (por omissão `/superset`, servido pelo nginx no mesmo domínio; em dev, `https://dev-protecaosocial.gov.st/superset`).

## Pagamentos e reconciliação

- Folha aprovada: "Enviar para pagamento" (`makePaymentForPayroll`), exportar ficheiro de pagamento e importar ficheiro de retorno.
- Endpoint único `/api/payroll/csv_reconciliation/`: `GET ?payroll_id=&blank=true` (ficheiro da folha), `GET ?payroll_id=&payroll_file_name=` (resultado), `POST ?payroll_id=` com `file` (retorno). `makePaymentForPayroll` dispara o envio para o BISTP.
- Transferências/faturas pendentes: "Registar pagamento" (`createBillPayment` / `createInvoicePayment`), direitos assumidos 156202 / 155202. Pagamentos parciais são rejeitados.

## PEP+: relatórios bimestrais e encaminhamentos

- Encaminhamentos: criar (sessão → família da lista de presenças) e editar tipo, estado, técnico e observações (`createEncaminhamento` / `updateEncaminhamento`). Direito: 159031 (confirmado).
- Relatórios: distrital (`create/updateRelatorioDistrital`, percentagens e médias calculadas no cliente), supervisão (`create/updateRelatorioSupervisao`) e roteiros de reunião (`create/updateRoteiroReuniao`). Direito: 159081 para os três (confirmado).
- Campos JSON editáveis no formato do backend (seed 0013): `dadosTecnicos`, `dadosEncaminhamentos`, `supervisores`, `avaliacoesTecnicos`, `sessoesPep` (passos a–i, nota 0–10), `modulosDificuldade`, `participantes`, `participantesManuais`, `resumoDaAgenda`.

## Agregados e Definições

- Agregados: criar (código, distrito/localidade e chefe), editar, eliminar; membros: adicionar, mudar parentesco/destinatário, passar a chefe (o anterior passa a "Outro familiar") e retirar (`createGroup`, `updateGroup`, `deleteGroup`, `addIndividualToGroup`, `editIndividualInGroup`, `removeIndividualFromGroup`). Direitos 180002–180004.
- Definições: catálogos editáveis (criar, editar, ativar/desativar, eliminar) para tipos de encaminhamento, módulos PEP+, categorias, canais, prioridades e sinalizações de reclamações. Direitos: 159014 (tipos de encaminhamento), 159011 (módulos PEP+), 127002 (catálogos de reclamações).
- Classes e disciplinas (159013): criar, editar, eliminar; cada classe escolhe as suas disciplinas e o limite de faltas por disciplina.
- Coordenações distritais (159121 gerir, 159122 eliminar): coordenador, técnico administrativo, técnicos operacionais; um distrito só pode ter uma coordenação ativa.
- Pontos de pagamento (direitos 201001–201004): nome, distrito/localidade e responsável.
- Planos de pagamento (direitos 157101–157104): código, nome, programa, regra de cálculo (`calculationRules`), periodicidade, validade e parâmetros JSON do cálculo.
- Grupos de tarefas (direitos 190001–190004): nome, regra de conclusão, membros e tipos de tarefa que aprovam (`taskSources`: payroll, payroll_reject, payroll_delete, payroll_reconciliation, benefit_delete, BenefitPlanService, import_valid_items, import_group_valid_items).
- OpenSearch: lista dos painéis (`opensearchDashboard`), editar nome, endereço e sincronização (`updateDashboard`). Direitos 199001 (consultar) e 199003 (editar). Não há criação nem eliminação no schema.
- Contratos (por prevenção, módulo contract do openIMIS; direitos 152101 consultar, 152102 criar, 152103 editar, 152104 eliminar, 152107 submeter, 152108 aprovar/contestar): lista, criar/editar rascunhos, submeter, aprovar, contestar, eliminar.
- Importação por API (api_etl; direitos 953001 consultar, 953002 executar): lista os serviços (`etlServicesByServiceName`) e executa um (`etlServiceMutation`) com confirmação.
- Localizações (direitos assumidos 121902 criar, 121903 editar, 121904 eliminar): por nível, filtro pelo nível acima, ver detalhe, criar, editar e eliminar.
- Escolas (159012): criar, editar, ativar/desativar e eliminar.
