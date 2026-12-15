# Diretrizes para agentes — AUTOSITES

Antes de implementar, leia:
- docs/BRAND-BOOK.md
- docs/PRODUCT-VISION.md
- docs/ARCHITECTURE.md
- docs/DESIGN-SYSTEM.md
- docs/ROADMAP.md

## Fluxo obrigatório
Adotar Superpowers:
1. Brainstorming: esclarecer requisitos e produzir design aprovado antes de codificar.
2. Writing plans: decompor em tarefas pequenas, arquivos e verificações.
3. Git worktrees/branches: isolar mudanças quando apropriado.
4. TDD: teste que falha, implementação mínima, refatoração.
5. Code review: revisar segurança, regressões, acessibilidade e consistência.
6. Verificação final: executar testes e inspeções antes de declarar concluído.

Não alegar que testes, deploy ou publicação foram executados sem evidência.

## Produto e arquitetura
- AUTOSITES é multi-tenant. Nunca permitir acesso cruzado entre oficinas.
- Não confiar em identificadores de tenant, papel ou plano enviados pelo frontend.
- Toda tabela privada precisa de autorização apropriada.
- Dados da oficina são independentes do template.
- Um motor universal de templates; não duplicar aplicações.
- Trocar template não pode apagar dados.
- Configurações usam schemas validados e versionados.
- Sites públicos responsivos, rápidos, acessíveis e indexáveis.
- Não inventar avaliações, depoimentos, métricas ou resultados.
- Conteúdo demonstrativo deve ser identificado.
- Nunca expor segredos no frontend ou em commits.
- Validar uploads, formulários e webhooks no servidor.
- Considerar LGPD e minimização de dados.

## Marca e interface
- Seguir docs/BRAND-BOOK.md e docs/DESIGN-SYSTEM.md.
- Não criar identidade paralela.
- Laranja é cor de ação, não decoração universal.
- Evitar gradientes, sombras fortes e clichês automotivos.
- Não usar emojis como ícones de interface.
- Preferir componentes reutilizáveis e estados explícitos.
- Formulários com labels, validação e mensagens acessíveis.
- Testar telas pequenas e grandes.

## Qualidade
- TypeScript estrito quando possível.
- Evitar any sem justificativa.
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
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->
