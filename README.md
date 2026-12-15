# WebSmith

**Sua oficina merece estar na internet.**

WebSmith é uma plataforma SaaS para oficinas mecânicas criarem, personalizarem, publicarem e administrarem sites profissionais sem precisar programar.

## Ambientes do produto
1. **Site institucional:** aquisição, demonstrações, planos e cadastro.
2. **Painel da oficina:** onboarding, dados, serviços, mídia, aparência, publicação e métricas.
3. **Sites públicos:** páginas rápidas, responsivas, indexáveis e orientadas à conversão.

## Documentação
- [Manual de Marca](docs/BRAND-BOOK.md)
- [Visão do Produto](docs/PRODUCT-VISION.md)
- [Arquitetura Técnica](docs/ARCHITECTURE.md)
- [Design System](docs/DESIGN-SYSTEM.md)
- [Roadmap](docs/ROADMAP.md)
- [Frontend Design](docs/FRONTEND-DESIGN.md)
- [Emil Design Engineering](docs/EMIL-DESIGN-ENGINEERING.md)
- [Diretrizes para agentes](AGENTS.md)

## Princípios
- Plataforma multi-tenant com isolamento entre oficinas.
- Um motor universal de templates alimentado por dados estruturados.
- Experiência simples para usuários sem conhecimento técnico.
- Sites mobile-first, rápidos, acessíveis e indexáveis.
- Segurança, privacidade e qualidade desde o início.

## Estado atual
O repositório contém a aplicação existente, integrações, migrações e testes. A presença desses arquivos não significa que os fluxos completos de cadastro, painel, publicação, cobrança e isolamento multi-tenant já estejam validados. Consulte o roadmap e os testes antes de considerar qualquer funcionalidade concluída.

## Processo de desenvolvimento
- GitHub é a fonte oficial do código.
- Trabalhar em branches de tarefa; não desenvolver diretamente em `main`.
- Abrir Pull Request para revisão antes de integrar.
- Aplicar Superpowers: esclarecer requisitos, planejar, TDD, revisão e verificação.
- Aplicar Emil Design Engineering em tarefas de UI, interação e motion.
- Lovable permanece como ambiente de visualização/integração existente; não reconstruir o projeto nem alterar configurações gerenciadas por ele sem necessidade e autorização.
- Nunca declarar testes, build, deploy ou publicação sem evidência.

## Executar localmente
Requer Node.js e npm — [instalação com nvm](https://github.com/nvm-sh/nvm#installing-and-updating) — ou [Bun](https://bun.sh/).

```sh
git clone https://github.com/israelegp13-gif/oficina-websmith.git
cd oficina-websmith
npm install
npm run dev
```

Com Bun:

```sh
bun install
bun run dev
```

Comandos disponíveis:

```sh
npm run test
npm run lint
npm run build
npm run preview
```

## Estrutura
- `src/`: aplicação, rotas, componentes, integrações e testes.
- `public/`: arquivos públicos.
- `drizzle/` e `supabase/`: banco e migrações gerenciados pelo fluxo definido no projeto.
- `package.json`: dependências e scripts.

## Ambiente e segredos
Para desenvolvimento local, copie `.env.example` para `.env` e preencha os valores a partir das configurações do projeto. Arquivos `.env*` são ignorados pelo Git, exceto `.env.example`. `SUPABASE_SERVICE_ROLE_KEY`, `LOVABLE_CRON_SECRET` e `LOVABLE_DB_MIGRATION_URL` são valores exclusivamente de servidor/ferramentas: nunca use prefixo `VITE_` nem os exponha no navegador. Nunca inclua valores reais em commits; segredos de produção devem permanecer em Project Settings → Secrets.

## Stack observada
- TanStack Start
- TypeScript
- React
- Tailwind CSS
- Supabase / Lovable Cloud
- Vitest
