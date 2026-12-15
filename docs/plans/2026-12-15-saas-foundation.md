# Plano de implementação — Fundação do SaaS

**Data:** 2026-12-15  
**Branch:** `feat/saas-foundation-auth-onboarding`  
**Base:** `chore/websmith-emil-design-engineering`  
**Escopo desta entrega:** autenticação e início do acesso ao painel, sem alterar banco, migrations ou arquivos gerados pelo Lovable.

## Contexto confirmado

- A aplicação usa TanStack Start/Router, React, TypeScript e Supabase Auth.
- O cliente Supabase persistente já existe em `src/integrations/supabase/client.ts` (arquivo gerenciado/gerado; não editar).
- O middleware `requireSupabaseAuth` valida o bearer token com Supabase e injeta cliente autenticado e userId (arquivo gerenciado/gerado; não editar).
- `attachSupabaseAuth` está registrado como function middleware em `src/start.ts`.
- A migration inicial já possui `create_workshop(name, slug)`, que cria uma oficina e associa o usuário autenticado como owner. Não editar migrations nem schema nesta tarefa.
- A rota raiz atual é a landing page; ainda não existem rotas de conta ou painel.

## Decisão de produto para o primeiro corte

- Autenticação inicial por e-mail e senha, usando Supabase Auth.
- Cadastro deve informar claramente que a confirmação por e-mail pode ser exigida conforme a configuração do projeto Supabase.
- Login e recuperação de senha terão mensagens de sucesso/erro explícitas.
- O painel será protegido no servidor sempre que acessar dados privados; esconder links no cliente não é controle de segurança.
- Não habilitar login social até validar provedores e URLs de redirect no ambiente Supabase.
- Não implementar cobrança nesta etapa.

## Plano de trabalho

1. Criar páginas públicas de cadastro, login e recuperação de senha, com validação no cliente, labels acessíveis, loading e feedback.
2. Criar fluxo de redefinição de senha e página de retorno/atualização de senha, usando a sessão de recuperação Supabase.
3. Criar uma rota inicial de painel que verifica sessão e apresenta o próximo passo de cadastro da oficina; não simular dados nem afirmar que a oficina já existe.
4. Implementar a chamada autenticada de criação da oficina usando a RPC existente, validando nome e slug no servidor e nunca aceitando user_id/role do navegador.
5. Garantir que toda função privada use `requireSupabaseAuth` e derive identidade do contexto autenticado.
6. Adicionar testes para schemas, fluxo de validação e regras de autorização que possam ser verificadas sem credenciais externas.
7. Revisar erros, acessibilidade, responsividade e mensagens em português brasileiro.

## Limites e riscos

- Não modificar `drizzle/`, `supabase/migrations/`, `src/integrations/supabase/types.ts`, `auth-middleware.ts`, `auth-attacher.ts` ou `client.ts`; são gerenciados pelo Lovable ou gerados.
- A configuração de confirmação de e-mail, templates SMTP e URLs autorizadas é feita no projeto Supabase/Lovable e precisa ser verificada no ambiente real.
- A RPC `create_workshop` atualmente limita cada usuário a uma oficina. A UI deve refletir essa regra até que o produto aprove múltiplas oficinas por usuário.
- Testes locais/build não podem ser declarados sem executar no ambiente de código.
- Não integrar esta branch à `main` nem alterar o PR #1.

## CI e PRs empilhados

O workflow de CI também reconhece PRs destinados à branch-base do PR #1, permitindo validar esta entrega empilhada sem incluir o escopo do PR #1 no diff. A verificação completa continua obrigatória antes de promover o PR.

## Critérios de aceite

- Visitante consegue abrir cadastro, login e recuperação de senha.
- Formulários validam entradas e apresentam estados de envio, sucesso e falha.
- Sessão existente leva o usuário ao painel; usuário não autenticado não acessa dados privados.
- Criação de oficina ocorre somente por chamada autenticada e associação owner é feita no backend/RPC.
- Nenhum identificador de usuário, papel ou plano é confiado ao frontend.
- Nenhuma migration, arquivo gerado ou segredo é alterado.
- Lint, typecheck, testes e build passam antes de abrir PR para revisão.

