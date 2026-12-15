# Plano — prévia real do site da oficina

## Objetivo
Permitir que o proprietário visualize os dados reais cadastrados em três composições de template antes de publicar o site, com alternância desktop/mobile e persistência explícita do modelo escolhido.

## Direção visual
- Preservar a identidade WebSmith no painel: grafite azulado #111820, laranja #FF6B35, neutros e Inter.
- A prévia representa a marca da oficina; o WebSmith aparece apenas na moldura de edição.
- Essencial: hierarquia direta e informativa.
- Profissional: apresentação de serviços e diferenciais com mais ênfase visual.
- Premium: composição editorial com tipografia e áreas de conteúdo assimétricas.
- Não inventar avaliações, fotos, preços ou depoimentos; campos ausentes ficam omitidos ou são indicados como conteúdo ainda não cadastrado.

## Implementação
1. Criar renderer de prévia reutilizável para os três templates.
2. Criar rota autenticada /previa-oficina que carrega dados pelo servidor, sem expor rascunhos publicamente.
3. Adicionar alternância de viewport desktop/mobile.
4. Permitir trocar e salvar o template sem alterar dados da oficina.
5. Adicionar acesso à prévia a partir da etapa final do onboarding.
6. Incluir testes da validação de identificadores de template.

## Segurança e limites
- Leitura e escrita permanecem protegidas por requireSupabaseAuth e membership obtida no servidor.
- Não criar rota pública nem publicar o site nesta etapa.
- Não alterar migrations, schema, políticas RLS, arquivos gerados ou configuração de storage.
- Não adicionar dependências.

## Verificações
Prettier, ESLint, testes, build e TypeScript pelo CI do PR. Teste integrado com Supabase real e revisão visual mobile/desktop ainda dependem do ambiente conectado.
