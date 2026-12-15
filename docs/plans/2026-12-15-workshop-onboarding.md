# Plano — Onboarding completo da oficina

**Branch:** `feat/workshop-onboarding-flow`  
**Base:** `feat/saas-foundation-auth-onboarding-v2`

## Objetivo
Permitir que o proprietário complete a configuração inicial da oficina em etapas, com salvamento persistente, sem alterar migrations, schema ou arquivos gerados pelo Lovable.

## Escopo
1. Carregar os dados reais da oficina e serviços vinculados ao usuário autenticado.
2. Editar apresentação, contatos, endereço, horários, especialidades e diferenciais.
3. Cadastrar, editar e remover serviços no tenant autenticado.
4. Escolher um dos templates já existentes.
5. Persistir a etapa atual e permitir retomar o fluxo.
6. Concluir o onboarding somente quando houver contato e pelo menos um serviço ativo.
7. Manter logotipo e galeria para uma etapa posterior de upload após validação das políticas do bucket `workshop-media`.

## Segurança
- Todas as Server Functions usam `requireSupabaseAuth`.
- O workshop_id é derivado de `workshop_members` no servidor; nunca é aceito do navegador.
- Escritas em serviços sempre filtram também pelo workshop_id derivado no servidor.
- O projeto usa RLS como camada adicional; nenhuma migration, política ou arquivo gerado será alterado nesta tarefa.
- Nenhum domínio público ou URL de publicação é presumido.

## Direção de interface
- Preservar grafite `#111820`, laranja `#FF6B35`, Inter e superfícies neutras.
- Fluxo curto, progressivo, mobile-first, com labels persistentes e feedback de salvamento.
- Sem animação decorativa; transições discretas e respeitando reduced motion.

## Verificações
- Testar schemas e regras de conclusão.
- Executar Prettier, ESLint, testes, build e TypeScript no ambiente CI.
- Validar integração Supabase real, políticas RLS e persistência antes de promover o PR.
