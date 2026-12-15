# AUTOSITES

**Sua oficina merece estar na internet.**

AUTOSITES é uma plataforma SaaS para oficinas mecânicas criarem, personalizarem, publicarem e administrarem sites profissionais sem precisar programar.

## Ambientes do produto
1. Site institucional: aquisição, demonstrações, planos e cadastro.
2. Painel da oficina: onboarding, dados, serviços, mídia, aparência, publicação e métricas.
3. Sites públicos: páginas rápidas, responsivas, indexáveis e orientadas à conversão.

## Documentação
- [Manual de Marca](docs/BRAND-BOOK.md)
- [Visão do Produto](docs/PRODUCT-VISION.md)
- [Arquitetura Técnica](docs/ARCHITECTURE.md)
- [Design System](docs/DESIGN-SYSTEM.md)
- [Roadmap](docs/ROADMAP.md)
- [Diretrizes para agentes](AGENTS.md)

## Princípios
- Plataforma multi-tenant com isolamento entre oficinas.
- Um motor universal de templates alimentado por dados estruturados.
- Experiência simples para usuários sem conhecimento técnico.
- Sites mobile-first, rápidos, acessíveis e indexáveis.
- Segurança, privacidade e qualidade desde o início.

## Status
Fundação e documentação. Nenhuma implementação funcional foi declarada concluída.

## Desenvolvimento
Seguir Superpowers: brainstorming e design aprovado, plano, TDD, revisão e verificação final. Consulte AGENTS.md antes de iniciar tarefas.

Repositório privado: https://github.com/israelegp13-gif/autosites

## Executar localmente
Você precisa de Node.js e npm — [instalação com nvm](https://github.com/nvm-sh/nvm#installing-and-updating) — ou de [Bun](https://bun.sh/).

Com npm:

```sh
git clone https://github.com/israelegp13-gif/autosites.git
cd autosites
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
npm run test       # testes automatizados
npm run lint       # análise estática
npm run build      # build de produção
npm run preview    # prévia do build
```

## Estrutura do código
- `src/`: aplicação, rotas, componentes, integrações e testes.
- `public/`: arquivos públicos e ícone do site.
- `drizzle/`: schema e migrações do banco de dados.
- `supabase/`: configuração do backend gerenciado pelo Lovable Cloud.
- `package.json`: dependências e scripts de desenvolvimento, teste e build.
- `vite.config.ts`, `tsconfig.json`, `vitest.config.ts` e `eslint.config.js`: configurações de execução e qualidade.

As variáveis públicas de ambiente ficam em `.env`. Não acrescente segredos a esse arquivo nem a outros arquivos versionados; chaves privadas devem ser configuradas em **Project Settings → Secrets**.

## Built with
- TanStack Start
- TypeScript
- React
- Tailwind CSS
- Lovable Cloud

## Build with Lovable
Abra o projeto no [editor Lovable](https://lovable.dev) para continuar construindo. A sincronização com o GitHub é configurada em **Project Settings → Git**; commits enviados à branch conectada também retornam ao Lovable.
