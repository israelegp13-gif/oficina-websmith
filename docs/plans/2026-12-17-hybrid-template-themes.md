# Plano — sistema híbrido de templates e temas

**Data:** 2026-12-17  
**Branch:** feat/template-themes-hybrid  
**Status:** direção visual aprovada; implementação depende de confirmar o projeto Lovable correto para alteração gerenciada do banco.

## Decisões aprovadas
- Direção híbrida: componentes e identidade coerentes, composições distintas por nível.
- Paletas predefinidas e personalização manual.
- Tema independente dos dados da oficina e do template.
- GitHub continua sendo a fonte oficial do código; Lovable permanece para visualização e operações de banco gerenciadas.

## Diagnóstico do código atual
- Já existem três identificadores de template e um renderer compartilhado.
- A prévia privada permite alternar Essencial, Profissional e Premium.
- A tabela workshops persiste o template, mas não possui campo de tema.
- O site público carrega o template da oficina, então a persistência de tema precisa ser conectada tanto à prévia quanto à leitura pública.

## Arquitetura proposta
1. Dados comerciais normalizados e independentes.
2. Template seleciona composição e módulos visuais.
3. Tema versionado contém paleta e tokens customizados.
4. Renderer recebe dados, template e tema resolvido.
5. Tema ausente/inválido cai na paleta padrão WebSmith.
6. Prévia oferece paletas e controles manuais com validação de contraste.
7. Backend valida e persiste o tema por oficina; frontend não define plano ou permissões.

## Modelos
- **Essencial:** navegação compacta, hero direto, serviços prioritários e contato.
- **Profissional:** hero dividido, especialidades, serviços em grade, diferenciais, galeria e contato.
- **Premium:** hero editorial de impacto, composição assimétrica, narrativa, galeria e conversão avançada.

## Plano de execução
- [x] Inspecionar renderer, prévia, dados e schema atuais.
- [x] Criar branch isolada.
- [x] Registrar direção visual e critérios.
- [ ] Confirmar o projeto Lovable correto e solicitar somente a alteração gerenciada do banco para persistir o tema.
- [ ] Implementar schemas/validação de tema e paletas.
- [ ] Evoluir o renderer para layouts híbridos e tokens CSS.
- [ ] Adicionar seletor de paleta e personalização manual à prévia.
- [ ] Conectar persistência autenticada e leitura pública.
- [ ] Testar schemas, renderer, persistência, contraste e regressões.
- [ ] Abrir PR com evidências e verificações.

## Bloqueio conhecido
O ID Supabase conhecido não é um ID de projeto Lovable. A tentativa de localizar o projeto pelo ID Supabase retornou project_not_found. Não alterar migrations nem contornar o fluxo gerenciado do banco. É necessário o link do projeto no editor Lovable para identificar o projeto correto.
