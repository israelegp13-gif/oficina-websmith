# Frontend Design — padrão visual WebSmith

**Skill instalada:** `.agents/skills/frontend-design/SKILL.md`  
**Fonte oficial:** https://github.com/anthropics/skills/tree/main/skills/frontend-design  
**Diretório de referência:** https://agenticskills.io/skills/frontend-design

## Papel no WebSmith
Use esta skill para planejar e avaliar a direção visual de páginas, dashboards, componentes e experiências de produto. Ela complementa — não substitui — a Emil Design Engineering, que orienta microinterações, feedback e motion.

## Regras específicas do produto
- O público inicial são oficinas mecânicas brasileiras; use linguagem, conteúdo e hierarquia que façam sentido para proprietários e gestores de oficinas.
- Preserve a identidade WebSmith aprovada: grafite azulado `#111820`, laranja `#FF6B35`, neutros claros e tipografia Inter, salvo decisão explícita de marca em contrário.
- Evite layouts genéricos de SaaS, grades de cards repetitivas, gradientes decorativos e elementos que não ajudem a compreender ou concluir uma tarefa.
- Não invente dados de oficinas, depoimentos, avaliações, resultados ou métricas. Conteúdo demonstrativo deve estar identificado.
- Não introduza outra identidade visual nem altere a marca para parecer mais "criativa". A distinção deve nascer do contexto real do produto, da composição, da hierarquia e do conteúdo.

## Processo obrigatório
1. Identificar usuário, contexto, objetivo principal e ação prioritária da tela.
2. Antes de codificar, propor um plano curto com paleta/tokens, tipografia, layout e princípios de composição.
3. Comparar o plano com o manual de marca e o design system existentes; explicar e remover escolhas genéricas ou conflitantes.
4. Construir com os componentes e padrões já existentes sempre que possível.
5. Fazer autocrítica visual: hierarquia, legibilidade, densidade, alinhamento, ritmo, consistência e conteúdo.
6. Verificar mobile, teclado, foco visível, contraste, reduced motion e estados vazios/erro/carregamento.
7. Registrar evidências visuais e executar verificações técnicas aplicáveis.

## Critérios de aprovação
- A tela tem uma ideia visual clara e apropriada à tarefa.
- Tipografia e hierarquia são intencionais e legíveis.
- Cada borda, cor, rótulo e agrupamento comunica estrutura ou ação.
- A interface não parece um template genérico nem um conjunto de cards sem hierarquia.
- O texto é claro, direto e escrito na linguagem do usuário.
- O destaque visual principal ajuda a entender ou executar a tarefa.
- Acessibilidade, responsividade e identidade WebSmith permanecem preservadas.

## Relação com Emil Design Engineering
Depois de estabelecer a direção visual, aplicar `.agents/skills/emil-design-eng/SKILL.md` para estados interativos, press/hover/focus, origem de popovers, timing, easing, transições e performance. Não adicionar motion apenas para ornamentar.
