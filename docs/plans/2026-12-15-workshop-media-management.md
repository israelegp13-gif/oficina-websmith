# Plano — identidade visual e mídia da oficina

## Objetivo
Permitir que o proprietário personalize a presença digital da oficina com logotipo, imagem de capa e galeria, ajuste o enquadramento das imagens, e visualize o resultado nos três templates sem publicar o site.

## Decisões
- Manter GitHub como fonte oficial; PR #6 será empilhado sobre PR #5.
- Reutilizar o bucket privado `workshop-media` e a tabela `media_assets` existentes.
- Não alterar migrations, schema, políticas RLS, arquivos gerados ou configuração do Lovable.
- O tenant sempre vem da membership autenticada no servidor.
- Processar o enquadramento no navegador usando Canvas: logotipo com proporção original preservada em canvas 2:1, capa 16:9, galeria 4:3; exportar WebP otimizado.
- O upload final permanece limitado a 5 MB e validado por assinatura binária no servidor.
- Gerar URLs assinadas para a prévia privada; a rota pública de mídia só entrega assets vinculados a oficinas publicadas.

## Escopo
1. Auditoria realizada no Supabase conectado: bucket `workshop-media` existe e é privado; políticas autenticadas permitem upload/leitura/exclusão apenas na pasta do tenant; RLS de `media_assets` restringe inserção/exclusão a membros e leitura pública a oficinas publicadas.
2. Fortalecer upload/exclusão: validar antes de ler o corpo, checar erros, limpar objetos órfãos e limitar ações à oficina autenticada.
3. Servir imagens publicamente somente quando o asset estiver associado a oficina publicada.
4. Gerar URLs temporárias autenticadas para imagens da prévia privada.
5. Criar gerenciador de mídia no onboarding com seleção, enquadramento, otimização, upload, remoção e estados de erro/sucesso.
6. Aplicar logotipo, capa e galeria nos três templates existentes.
7. Testar validação, geometria do recorte e limites; executar Prettier, ESLint, testes, build e TypeScript via CI.

## Riscos e limites
- O bucket existente foi confirmado como privado. Não torná-lo público.
- A rota de serviço usa credencial administrativa e deve verificar a existência do asset por meio do cliente público/RLS antes de baixar o objeto.
- O preview precisa usar URL assinada porque o conteúdo ainda não publicado não pode ser exposto pelo endpoint público.
- A transformação Canvas melhora dimensões e formato, mas não substitui antivírus nem validação server-side.
- Testes integrados de upload, RLS e acesso cruzado ainda exigem ambiente Supabase real.
