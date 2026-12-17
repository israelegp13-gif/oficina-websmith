# Entrega 1 — Motor de Publicação

## Base e limites

- Base confirmada: `main`, `origin/main` e o trabalho local apontam para `6b501ac0a59e2ad7812da61ad8d3c6c667885511`; a árvore está limpa.
- Isolar a implementação em uma branch curta, com commits pequenos e Pull Request para `main`. Não editar ou integrar `main`, não fazer deploy e não publicar o app nesta entrega.
- Não alterar `drizzle/`, migrations, schema, RLS, storage, dados reais, tipos gerados nem arquivos de `src/integrations/supabase/`.
- Não adicionar dependências. A stack atual de TanStack Start, React Query, Zod, Tailwind, Lucide e Vitest é suficiente.
- Nesta infraestrutura, usar `https://autosites.lovable.app/oficina/<slug>`. Não prometer subdomínios por oficina ou domínios próprios; isso exigiria suporte de host routing e DNS atualmente não confirmado.

## Estado atual confirmado

| Área | Já existe e deve ser reutilizado | Lacuna ou ajuste necessário |
|---|---|---|
| Dados | `workshops.status`, `published_at`, slug único, templates e dados estruturados | Nenhuma mudança de schema necessária |
| Acesso | `requireSupabaseAuth`, bearer em `src/start.ts`, membership e RLS por oficina | A mutação de publicação ainda não existe |
| Site público | `getPublicSite`, `submitLead`, `trackEvent` e cliente público limitado por RLS | Não há rota pública por slug; consultas e erros precisam de endurecimento |
| Templates | `WorkshopPreview.tsx` contém as três composições sobre `SiteData` | O arquivo mistura renderer, moldura, seleção de modelo e textos privados |
| Conversão | `LeadForm.tsx` valida consentimento e honeypot e possui modos live/preview/demo | O renderer não usa o formulário e o WhatsApp não registra cliques |
| Painel | Exibe oficina e estado draft/published | Não publica, despublica, mostra bloqueios nem oferece link público |
| SEO | `head()` por rota, SSR e `robots.txt` permissivo | Faltam metadados por oficina, canonical, noindex e 404 em português |
| Testes | Schemas, autenticação e correspondência da rota inicial | Faltam testes de publicação, site público, leads, eventos e isolamento |

As políticas ativas foram consultadas: anon lê somente workshops publicados, serviços ativos e mídia de publicados; leads e eventos só podem ser inseridos para workshops publicados; membros atualizam apenas oficinas às quais pertencem. Owner e editor já são membros autorizados pela política de update existente.

## Desenho técnico

```text
Visitante -> /oficina/$slug -> loader SSR -> getPublicSite
                                      -> published: renderer + SEO + contatos
                                      -> unpublished: aviso seguro + noindex
                                      -> missing: notFound() + HTTP 404

Membro -> Painel -> setWorkshopPublication({ action })
                        -> requireSupabaseAuth
                        -> membership pelo context.userId
                        -> validação no servidor + RLS
                        -> status/published_at -> estado atualizado no painel
```

### Contratos

- `setWorkshopPublication`, em `src/lib/workshop-publication.functions.ts`: entrada estrita `{ action: "publish" | "unpublish" }`, sem `workshop_id`, `role` ou `status`. Publicar valida `publishBlockers`; despublicar não apaga dados. Retorna o estado persistido ou bloqueios tipados.
- `getPublicSite`: mantém o resultado discriminated, mas `unpublished` deixa de devolver o nome do rascunho. A consulta pública projeta somente colunas necessárias e filtra explicitamente `status = published`, além da RLS.
- `WorkshopSiteRenderer`: novo componente compartilhado com `site`, `mode: "preview" | "live"` e callback opcional de WhatsApp. `WorkshopPreview` conserva somente os controles privados e a moldura.
- `publicWorkshopPath` e `publicWorkshopUrl`: helpers client-safe para painel, canonical e `og:url` usarem exatamente o mesmo endereço.

## Tarefas ordenadas

### 1. Preparar a branch e testes de caracterização

- Criar a branch de trabalho a partir do commit confirmado, pelo fluxo Git da plataforma.
- Antes do refactor, adicionar testes que preservem os três templates, a troca de modelo sem perda de dados e o comportamento não persistente da prévia.
- Arquivos: `src/test/app-routing.test.tsx`, novo teste do renderer; nenhum arquivo de produção nesta etapa.

### 2. Extrair o renderer sem redesign

- Criar `src/components/site/WorkshopSiteRenderer.tsx` movendo a composição atual de Essencial, Profissional e Premium, incluindo serviços, galeria, endereço e horários.
- Reduzir `src/components/site/WorkshopPreview.tsx` aos controles de modelo, viewport e salvamento, envolvendo o renderer em modo preview.
- Incorporar `LeadForm` no renderer: `preview` nunca envia; `live` usa o fluxo real. O modo público não recebe botões de edição, textos de prévia ou moldura.
- Preservar `#111820`, `#FF6B35`, Inter, conteúdo real e ausência de depoimentos/métricas inventados. Somente feedback discreto de estado, foco visível e active scale; respeitar reduced motion.

| Before | After | Why |
|---|---|---|
| Templates e controles privados no mesmo componente | Renderer compartilhado e controles somente na prévia | Reuso sem expor ações privadas |
| Formulário existente fora dos templates | Mesmo formulário acessível nos três templates | Conversão consistente sem duplicação |
| Sucesso simulado na prévia | Texto explícito de prévia; gravação somente no modo live | Não confundir demonstração com lead real |

### 3. Endurecer as funções públicas

- Editar `src/lib/public-site.functions.ts` e `src/lib/site-data.ts`.
- Manter slug inválido/inexistente como `missing`; para distinguir rascunho, usar a consulta administrativa estreita já existente somente com `id`, sem devolver nome ou conteúdo. Nunca usar service role para a leitura pública normal.
- Tratar erros de serviços e mídia em vez de apresentar silenciosamente um site parcial.
- Em `submitLead` e `trackEvent`, resolver o tenant pelo slug no servidor, exigir publicação explícita e RLS, registrar falhas e nunca devolver sucesso quando o evento não foi gravado.
- Se o lead foi gravado e apenas o evento estatístico falhou, manter o sucesso do lead e registrar o erro interno; não induzir reenvio duplicado.
- Testes primeiro: publicado, draft, inexistente, slug inválido, serviço inativo, lead válido, consentimento/honeypot, lead ou evento em draft e falha de insert.

### 4. Criar a rota pública SSR e o SEO por oficina

- Criar `src/routes/oficina.$slug.tsx` com `createFileRoute("/oficina/$slug")`, loader via `queryClient.ensureQueryData`, query key contendo o slug e `useSuspenseQuery` no componente.
- Definir `errorComponent` e `notFoundComponent`. `missing` usa `notFound()` e HTTP 404; `unpublished` mostra apenas uma mensagem genérica, sem formulário, WhatsApp ou dados do rascunho.
- Em `head()`, publicado recebe title, description, OG/Twitter textual, `robots: index,follow`, canonical e `og:url` autorreferentes. Draft/erro/inexistente recebem `noindex,nofollow` e título genérico seguro quando `loaderData` não existir.
- Omitir `og:image`/`twitter:image` enquanto as imagens atuais não tiverem uma versão absoluta de 1200×630; não marcar a imagem original como se fosse share card.
- Adicionar `src/lib/public-site-url.ts` com a origem pública `https://autosites.lovable.app` e helpers de path/URL. Não derivar canonical de headers manipuláveis nem do host de preview.
- Não criar sitemap dinâmico, JSON-LD ou host wildcard neste corte.

### 5. Implementar publicação e despublicação autenticadas

- Criar `src/lib/workshop-publication.functions.ts` com `requireSupabaseAuth` e entrada estrita de ação.
- Extrair o helper de membership já usado pelo onboarding para `src/lib/workshop-access.server.ts`; reutilizá-lo no novo fluxo e em `workshop-onboarding.functions.ts`, sem alterar seu comportamento.
- Publicar: buscar a oficina do membro, contar serviços ativos, aplicar `publishBlockers` no servidor e atualizar `status = published` e `published_at` com horário do servidor.
- Despublicar: atualizar somente a oficina do membro para `status = draft` e `published_at = null`; preservar serviços, mídia, leads e template.
- Usar `context.supabase` e RLS, nunca service role. Conferir a linha retornada antes de comunicar sucesso.
- Testes primeiro: sem sessão/membership, owner, editor, dados incompletos, publish, unpublish, falha de update e tentativa de enviar ID/status de outra oficina.

### 6. Ligar publicação, métricas e formulário às interfaces

- Editar `src/routes/painel.tsx`: ação Publicar, confirmação para Despublicar com o AlertDialog instalado, bloqueios com orientação para `/configurar-oficina`, link `/oficina/$slug` somente quando publicado e link para a prévia privada.
- Usar `useServerFn` + `useMutation`; manter pending/disabled, `role="alert"` para falha e `role="status"` para sucesso. Atualizar o painel somente com o DTO persistido e invalidar as queries afetadas se o carregamento for convertido para Query.
- Na página pública, registrar `visit` uma vez por montagem em modo live e `whatsapp_click` ao abrir o WhatsApp, usando mutation sem atrasar a navegação. Preview não registra eventos.
- Manter telefone como fallback existente; não criar um evento novo nem ampliar o enum nesta entrega.
- Cobrir loading, empty, success e error sem alterar autenticação, logout ou criação de oficina.

### 7. Fechar o comportamento de mídia após despublicação

- Revisar `src/routes/api/public/media/$.ts`: a RLS já bloqueia novas leituras de drafts, mas `immutable` por uma hora pode deixar cópias em cache após despublicar.
- Substituir por revalidação obrigatória (`public, max-age=0, must-revalidate`) para que cada reuso de cache dependa de uma nova autorização.
- Verificar que mídia válida de publicada responde com MIME correto e que a mesma URL deixa de responder após unpublish; manter 404 genérico.

### 8. Completar a matriz automatizada

- Novos testes: `src/test/public-site.test.ts`, `src/test/workshop-publication.test.ts`, `src/test/workshop-site-renderer.test.tsx` e `src/test/lead-form.test.tsx`; ampliar routing e schemas existentes quando necessário.
- Testes de servidor usam clientes/fakes controlados, sem gravar no banco real. Eles comprovam contratos, filtros e derivação de tenant; não serão apresentados como prova independente de RLS.
- Tentativas cruzadas: membro A não escolhe o ID da oficina B; slug não vira ID confiável; draft B não aceita lead/evento; serviço e mídia de outro tenant não entram no DTO.
- Componentes: três templates com os mesmos dados, preview sem RPC, live com lead, clique WhatsApp, ausência de controles privados e mensagens seguras.
- Executar testes e lint, ler o resultado de build da plataforma e exigir Prettier, testes, lint, build e typecheck no CI do PR. O workflow já cobre PRs para `main`; não editá-lo.

### 9. Revisão visual, segurança, documentação e PR

- Conferir SSR e status HTTP com HTML real, não somente renderização client-side; testar navegação direta e interna.
- Revisar em 360, 768, 1024 e 1440 px, teclado, toque, foco, contraste e reduced motion; registrar a tabela Before/After/Why dos achados visuais.
- Validar o ciclo completo com uma oficina de teste autorizada: configurar, publicar, abrir site, enviar lead, clicar WhatsApp, despublicar e tentar novamente as URLs pública e de mídia.
- Atualizar `docs/ARCHITECTURE.md` com a decisão de URL por caminho e `docs/ROADMAP.md` somente para itens efetivamente verificados.
- Abrir PR com escopo, riscos, evidências e limitações. Não integrar nem fazer deploy.

## Riscos e dependências externas

- **SSR:** loaders e `head()` também rodam no servidor; nenhum acesso a browser storage ou sessão privada na rota pública. QueryClient permanece por requisição.
- **SEO:** canonical aponta para produção, nunca para preview; uma mudança futura de domínio exige atualizar o helper e republicar. Metadados só ficam no endereço publicado após uma publicação futura, fora desta entrega.
- **Host routing:** caminhos por slug funcionam sem DNS curinga. Subdomínios/domínios próprios ficam formalmente fora do escopo até suporte comprovado da infraestrutura.
- **RLS real:** testes com fakes não substituem uma prova com dois tenants. A validação integrada final depende de conta e oficinas de teste autorizadas ou de um ambiente isolado; nenhum dado real será criado ou alterado sem essa autorização.
- **Configuração:** nenhuma nova variável, secret ou integração é necessária para o código proposto. A origem pública conhecida já é `https://autosites.lovable.app`.

## Critérios de aceite

1. Cada oficina publicada abre em `/oficina/<slug>` com SSR e um dos três templates sobre os mesmos dados.
2. Somente membros autenticados publicam/despublicam a própria oficina; ID, papel e estado não são aceitos como autoridade do navegador.
3. Draft não expõe conteúdo, mídia nova, formulário ou contatos; slug inexistente retorna 404 e draft mostra aviso distinto com noindex.
4. Title, description, canonical, robots e OG básico são específicos e seguros; nenhum subdomínio não suportado é prometido.
5. Lead e cliques WhatsApp funcionam somente no site publicado; leads mantêm consentimento e tenant derivado no servidor.
6. O painel mostra estado, bloqueios, confirmação, loading, erro, sucesso, empty state e link público quando aplicável.
7. Testes de slug, status, autorização, leads, eventos e acesso cruzado passam; as verificações de RLS real são identificadas separadamente.
8. Nenhum schema, migration, arquivo gerado ou dado real muda; marca e fluxos existentes permanecem intactos.
9. O trabalho termina em PR revisável, sem alteração direta da `main`, merge, deploy ou publicação.
