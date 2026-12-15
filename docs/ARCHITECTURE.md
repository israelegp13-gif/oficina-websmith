# AUTOSITES — Arquitetura Técnica
**Proposta inicial — validar antes de implementar**

## Princípios
- Multi-tenant desde o primeiro schema.
- Separar dados da oficina da apresentação.
- Um único motor de templates.
- Backend como autoridade para permissões e planos.
- Sites públicos rápidos, renderizáveis e indexáveis.
- Segurança, observabilidade e testes desde o início.

## Stack candidata
Frontend React + TypeScript; Vite se compatível com Lovable; Tailwind CSS e componentes acessíveis; Supabase Auth, PostgreSQL, Storage e Edge Functions se aprovado; Vitest/Testing Library e Playwright; provedor de mapas, e-mail e pagamentos a selecionar.

A stack definitiva depende da inspeção do projeto Lovable e da validação de SSR/SEO, domínios e custos. Não adicionar dependências sem justificar.

## Ambientes
1. Marketing: landing page.
2. App autenticado: painel.
3. Publicação: renderer dos sites das oficinas.
4. Administração: operação interna com permissões separadas.

## Multi-tenancy
Entidades de negócio carregam workshop_id ou relacionam-se à oficina. Toda consulta privada valida membership no backend e em RLS. Não confiar em workshop_id enviado pelo cliente. Papéis iniciais: owner e editor. Admin da plataforma é separado. Testar tentativas de acesso cruzado.

## Modelo de dados conceitual
- profiles: dados básicos do usuário.
- workshops: nome, slug, descrição, contatos, endereço, coordenadas, horários e status.
- workshop_members: user_id, workshop_id e role.
- services: workshop_id, nome, descrição, categoria, ordem e status.
- media_assets: workshop_id, caminho, tipo, tamanho e metadados.
- templates: identificador, versão e disponibilidade.
- site_configurations: workshop_id, template_id, tokens e opções.
- domains: workshop_id, hostname e status de verificação.
- leads: workshop_id, origem, conteúdo, consentimento e estado.
- appointments: workshop_id, contato, horário solicitado e estado.
- subscriptions: oficina, provedor, IDs externos, status e período.
- plan_entitlements: recursos permitidos por plano.
- analytics_events: oficina, tipo, timestamp e metadados minimizados.

Adicionar constraints, índices, FKs e retenção conforme os fluxos forem definidos. Slugs e domínios devem ser únicos globalmente quando aplicável.

## Motor universal de templates
Separar dados normalizados, configuração de apresentação e renderer. Não armazenar código arbitrário do usuário. Configurações devem usar schema validado e versionado. Trocar template não pode apagar dados. Templates são componentes versionados com estratégia de migração.

## Publicação e domínios
MVP: subdomínio slug.autosites.com.br, validação de slug, publicação/despublicação, página não publicada e HTTPS.

Fase posterior: domínio próprio, verificação DNS, certificado, conflito de hostname e instruções DNS.

Resolver hostname para tenant publicado sem confiar em parâmetros manipuláveis do cliente.

## Arquivos
Validar MIME real, extensão e tamanho. Gerar versões otimizadas e thumbnails. Limitar dimensões, bloquear executáveis, aplicar políticas por tenant e remover arquivos órfãos por processo controlado.

## SEO e performance
Conteúdo público indexável, title, description, canonical, Open Graph, sitemap, robots apropriado para rascunhos e dados estruturados locais somente com dados reais. Imagens responsivas, lazy loading fora da primeira dobra e monitoramento de Core Web Vitals.

## Segurança e privacidade
RLS em tabelas privadas expostas; autorização no servidor; segredos fora do frontend; webhooks assinados e idempotentes; rate limiting; validação de entrada; logs minimizados; consentimento e retenção; exportação/exclusão LGPD; backups e restauração testada.

## Integrações
WhatsApp via link no MVP; API oficial somente se necessário. Mapas com endereço e pin confirmados. E-mail para verificação/recuperação. Pagamentos recorrentes com webhooks. Analytics com minimização e consentimento.

## Observabilidade
Logs estruturados, rastreamento de erros, monitoramento de disponibilidade, alertas para falhas de publicação/webhooks, backups e runbook.

## Testes
Unitários para schemas, templates e entitlements; integração para persistência, RLS e storage; E2E para cadastro, onboarding, edição e publicação; testes negativos de isolamento; responsividade, acessibilidade, SEO e performance.

## Decisões abertas
Provedor de mapas, cobrança, SSR/renderer, e-mail, trial, cancelamento, preços, limites e domínio personalizado.
