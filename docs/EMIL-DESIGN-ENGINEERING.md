# Emil Design Engineering — padrão de interface WebSmith

**Skill de referência:** Emil Kowalski — `emil-design-eng`  
**Fonte upstream:** https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng  
**Diretório da skill:** https://agenticskills.io/skills/emil-design-eng

Este documento adapta os princípios essenciais da skill ao contexto do WebSmith. A fonte upstream é a referência completa; consulte-a antes de tarefas complexas de motion ou componentes.

## Quando aplicar
Obrigatório em criação, revisão ou implementação de UI: landing page, painel, onboarding, formulários, navegação, menus, diálogos, popovers, tooltips, feedback, estados de carregamento e microinterações.

## Filosofia
- A interface não deve apenas funcionar; cada detalhe deve tornar o uso claro, coerente e agradável.
- Bons padrões por padrão valem mais do que muitas opções de configuração.
- Pequenos detalhes acumulam qualidade: feedback imediato, hierarquia, estados consistentes, transições naturais e tratamento de bordas.
- Preservar a identidade WebSmith existente. A skill orienta o acabamento e a engenharia, não autoriza redesenhar a marca sem pedido.

## Processo antes de implementar
1. Inspecionar o componente, tokens, dependências, APIs e padrões já existentes.
2. Entender a frequência de uso e o objetivo de cada interação.
3. Decidir se animação é realmente necessária; ações repetidas e acionadas por teclado devem ser instantâneas.
4. Definir estados default, hover, focus-visible, active, loading, disabled, success e error quando aplicáveis.
5. Implementar a menor mudança coerente, sem adicionar dependências sem justificativa.
6. Verificar teclado, toque, leitores de tela, reduced motion e responsividade.
7. Rever visualmente e testar a interação em contexto real sempre que o ambiente permitir.

## Motion e timing
- Cada animação precisa explicar uma mudança de estado, relação espacial, feedback ou transição que evite um salto visual.
- Não animar por decoração recorrente.
- Priorizar CSS transitions para estados de UI interrompíveis; usar keyframes para movimento contínuo ou sequências não interativas.
- Animar preferencialmente `transform` e `opacity`; evitar animar propriedades que provoquem layout como `width`, `height`, `margin` ou `padding`.
- Curva padrão de entrada/feedback: `cubic-bezier(0.23, 1, 0.32, 1)`.
- Curva para movimento no espaço: `cubic-bezier(0.77, 0, 0.175, 1)`.
- Referências de duração: press feedback 100–160ms; tooltip/popover 125–200ms; dropdown/select 150–250ms. Em geral, manter UI abaixo de 300ms; modais/drawers podem exigir mais tempo quando justificado.
- Nunca usar `transition: all`; declarar propriedades específicas.
- Não usar `ease-in` para entradas de UI.
- Botões e elementos pressionáveis devem oferecer feedback ativo sutil, sem prejudicar foco ou legibilidade.
- Popovers devem originar-se visualmente do gatilho; modais permanecem centrados.
- Evitar `scale(0)`; usar pequenas variações de escala combinadas com opacidade quando apropriado.

## Acessibilidade e dispositivos
- Respeitar `prefers-reduced-motion`: remover deslocamentos e movimentos não essenciais; manter transições discretas de cor/opacidade quando ajudam a compreensão.
- Hover visual somente em dispositivos com ponteiro preciso: `@media (hover: hover) and (pointer: fine)`.
- Não depender de hover para expor ações ou informações essenciais.
- Toda ação deve ter alternativa por teclado; foco visível e ordem de tabulação lógica.
- Não animar ações iniciadas pelo teclado de uso frequente.
- Gestos de arrastar devem ter alternativa acessível e proteção contra multi-touch quando aplicável.

## Performance e consistência
- Preferir CSS para movimentos predeterminados em `transform`/ `opacity`.
- Não adicionar Motion/Framer Motion ou outra biblioteca se CSS e componentes instalados resolverem.
- Evitar animações longas, loops decorativos e efeitos que disputem atenção com a tarefa.
- Não bloquear interação enquanto elementos entram em sequência.
- Usar stagger curto e apenas quando melhora a leitura da hierarquia.
- Manter o tom de movimento coerente com produto profissional: rápido, discreto e previsível.

## Formato obrigatório da revisão visual
Apresentar os achados em tabela Markdown com uma linha por problema:

| Before | After | Why |
|---|---|---|
| Comportamento/trecho atual | Correção proposta | Razão objetiva de usabilidade, consistência, acessibilidade ou performance |

## Checklist de saída
- [ ] A interação tem propósito claro e feedback imediato.
- [ ] Estados de hover, focus-visible, active, loading e disabled estão coerentes.
- [ ] Não há dependência de hover ou gesto exclusivo.
- [ ] Reduced motion foi respeitado.
- [ ] Timing e easing combinam com frequência e natureza da ação.
- [ ] Movimento usa propriedades de baixo custo quando possível.
- [ ] A identidade visual WebSmith foi preservada.
- [ ] Layout verificado em 360, 768, 1024 e 1440 px quando aplicável.
- [ ] Testes relevantes, lint e build executados; resultados reportados sem suposições.
- [ ] Capturas ou evidências visuais registradas quando disponíveis.

## Limites
- Acessibilidade, segurança, requisitos do produto e consistência do design system prevalecem sobre preferências estilísticas.
- Não inventar resultados de testes.
- Não alterar banco, migrações ou arquivos gerados fora do fluxo autorizado pelo Lovable.
- Não implementar polish visual sobre fluxos quebrados sem registrar a dependência funcional.
