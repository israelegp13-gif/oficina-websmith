# AUTOSITES — Design System
**Versão 1.0**

## Fundamentos
Interface moderna, clara, confiável e simples. Identidade grafite azulado, laranja de ação e superfícies neutras. Fonte Inter. Ícones de uma única família consistente, preferencialmente Lucide.

## Tokens de cor

~~~css
:root {
  --auto-midnight: #111820;
  --auto-graphite: #1B2632;
  --auto-orange: #FF6B35;
  --auto-orange-dark: #E65322;
  --auto-white: #FFFFFF;
  --auto-mist: #F3F5F7;
  --auto-slate: #64748B;
  --auto-border: #E2E8F0;
  --color-success: #16A36A;
  --color-warning: #E5A000;
  --color-danger: #DC4545;
  --color-info: #3478D4;
}
~~~

Criar tokens semânticos: background, surface, text, text-muted, border, primary, primary-hover, success, warning e danger. Testar contraste.

## Tipografia
Inter 400, 500, 600 e 700. Escala: display 52–64 px; H1/H2 36–44 px; H3 24–28 px; H4 18–20 px; body 16 px; small 14 px; caption 12 px. Line-height confortável.

## Espaçamento e raios
Escala 4, 8, 12, 16, 24, 32, 48, 64, 80 e 96 px. Raios 6, 8, 12, 16 e 24 px conforme componente.

## Componentes
Button, Input, Textarea, Select, Checkbox, Upload, Card, StatCard, Badge, StatusIndicator, Modal, AlertDialog, Toast, Tabs, Breadcrumb, Sidebar, Topbar, DataTable, EmptyState, Skeleton, Tooltip, FormField, ProgressStepper e TemplatePreview.

Componentes devem cobrir estados default, hover, focus-visible, disabled, loading e error quando aplicável.

## Botões
Altura 44–48 px, raio 8 px, texto semibold. Primário laranja com contraste validado; hover laranja escuro; foco visível. Evitar ações primárias concorrentes.

## Formulários
Altura 44–48 px. Label persistente; placeholder não substitui label. Descrição e erro associados ao campo. Validação não apaga conteúdo. Estados de envio e confirmação. Campos agrupados por tarefa.

## Cards
Fundo branco, borda sutil, raio 12 px, padding 20–24 px. Sombras leves somente quando ajudam a separar camadas.

## Layout por ambiente
**Marketing:** visual editorial, hero objetivo, CTA laranja, demonstrações, navegação simples e respiro.

**Painel:** fundo Auto Mist, navegação consistente, superfícies brancas, laranja reservado à ação principal, baixa densidade cognitiva.

**Sites públicos:** composição própria por template. A marca da oficina deve prevalecer sobre a marca AUTOSITES. Conteúdo responsivo, acessível e com CTA claro.

## Templates
Essencial: direto e informativo. Profissional: confiança, diferenciais e captação. Premium: composição editorial e recursos avançados. Compartilhar schemas e componentes de conteúdo, mas não apenas trocar cores.

## Responsividade
Testar pelo menos 360, 768, 1024 e 1440 px. Definir breakpoints no código de forma centralizada.

## Acessibilidade
Alvo WCAG 2.2 AA. Teclado, foco visível, labels, mensagens acessíveis, contraste, alt text e prefers-reduced-motion.

## Movimento
Transições discretas e rápidas; movimento comunica estado, não atrasa tarefas. Respeitar redução de movimento.

## Consistência
Não inventar cores sem justificativa, duplicar componentes, usar emojis como ícones, aplicar gradientes/sombras fortes por padrão ou reduzir contraste por estética. Mudanças de identidade exigem atualizar este documento.
