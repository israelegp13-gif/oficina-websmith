# Diretrizes para agentes — WebSmith

Antes de implementar, leia:
- `docs/BRAND-BOOK.md`
- `docs/PRODUCT-VISION.md`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN-SYSTEM.md`
- `docs/ROADMAP.md`
- `docs/EMIL-DESIGN-ENGINEERING.md` para qualquer trabalho de interface, interação ou animação.

## Fonte oficial e fluxo Git
- O repositório GitHub `israelegp13-gif/oficina-websmith` é a fonte oficial do código.
- Não implementar diretamente em `main`.
- Criar uma branch curta por tarefa e manter commits pequenos e descritivos.
- Abrir Pull Request com escopo, riscos, testes e evidências.
- Não reescrever histórico já publicado: sem force push, rebase, amend ou squash de commits publicados.
- Não integrar PR sem revisão e verificações adequadas.
- Lovable é mantido como ambiente de visualização/integração existente; não reconstruir o app nem editar artefatos gerados ou recursos gerenciados por Lovable sem seguir as instruções do projeto.

## Fluxo obrigatório
Adotar Superpowers:
1. **Brainstorming:** esclarecer requisitos e registrar a solução antes de codificar.
2. **Writing plans:** decompor em tarefas pequenas, arquivos e verificações.
3. **Branches/worktrees:** isolar mudanças.
4. **TDD:** teste que falha, implementação mínima, refatoração.
5. **Code review:** revisar segurança, regressões, acessibilidade e consistência.
6. **Verificação final:** executar testes e inspeções pertinentes antes de declarar concluído.

Não alegar que testes, lint, typecheck, build, deploy ou publicação foram executados sem evidência.

## Emil Design Engineering
Para tarefas de interface, aplicar em conjunto as duas skills instaladas:
- **Frontend Design (Anthropic):** `.agents/skills/frontend-design/SKILL.md` — direção visual, identidade distinta, tipografia, composição, conteúdo e crítica de design. Fonte: https://github.com/anthropics/skills/tree/main/skills/frontend-design. Licença em `.agents/skills/frontend-design/LICENSE.txt`.
- **Emil Design Engineering:** `.agents/skills/emil-design-eng/SKILL.md` — interação, microfeedback, motion, timing, acessibilidade e acabamento. Fonte: https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng. Licença em `.agents/skills/emil-design-eng/LICENSE`.

Em caso de conflito, preservar a identidade aprovada do WebSmith, as necessidades dos usuários e os requisitos de acessibilidade. Frontend Design orienta a direção visual; Emil orienta a engenharia de interação e motion. Consulte também `docs/EMIL-DESIGN-ENGINEERING.md`.

Não instalar dependências ou adicionar bibliotecas de animação apenas por preferência. Inspecionar a stack e componentes já disponíveis antes de escolher uma solução.

## Produto e arquitetura
- WebSmith é multi-tenant. Nunca permitir acesso cruzado entre oficinas.
- Não confiar em identificadores de tenant, papel ou plano enviados pelo frontend.
- Toda tabela privada precisa de autorização apropriada.
- Dados da oficina são independentes do template.
- Um motor universal de templates; não duplicar aplicações.
- Trocar template não pode apagar dados.
- Configurações usam schemas validados e versionados.
- Sites públicos responsivos, rápidos, acessíveis e indexáveis.
- Não inventar avaliações, depoimentos, métricas ou resultados.
- Conteúdo demonstrativo deve estar identificado.
- Nunca expor segredos no frontend ou em commits.
- Validar uploads, formulários e webhooks no servidor.
- Considerar LGPD e minimização de dados.

## Marca e interface
- Seguir `docs/BRAND-BOOK.md` e `docs/DESIGN-SYSTEM.md`.
- Preservar a identidade visual existente; não criar identidade paralela.
- Laranja é cor de ação, não decoração universal.
- Evitar gradientes, sombras fortes e clichês automotivos.
- Não usar emojis como ícones de interface.
- Preferir componentes reutilizáveis e estados explícitos.
- Formulários com labels, validação e mensagens acessíveis.
- Testar telas pequenas e grandes.

## Qualidade
- Keep existing private URLs client-only with a shared pre-render verified-user check; bearer middleware remains authoritative for server access because browser sessions are unavailable to SSR.
- TypeScript estrito quando possível.
- Evitar `any` sem justificativa.
- Testar regras de negócio e permissões.
- Cobrir loading, empty, error e success.
- Não introduzir dependências sem necessidade.
- Atualizar documentação quando decisões arquiteturais mudarem.
- Nunca afirmar que algo está pronto sem executar verificações pertinentes.

<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the Lovable MCP connected, ask Lovable to manage
these areas when needed.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
