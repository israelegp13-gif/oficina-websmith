# WebSmith — Design System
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

**Sites públicos:** composição própria por template. A marca da oficina deve prevalecer sobre a marca WebSmith. Conteúdo responsivo, acessível e com CTA claro.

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


## Sistema híbrido de templates e temas — proposta aprovada

A linha de templates usa a direção **híbrida**: identidade e componentes fundamentais coerentes, com composições e hierarquias próprias para cada nível. Não criar três versões que apenas variam cores ou quantidade de cards.

### Direção por modelo
- **Essencial:** estrutura compacta, apresentação direta, serviços prioritários e contato rápido.
- **Profissional:** hero dividido, especialidades, serviços em grade, diferenciais e galeria.
- **Premium:** composição editorial, imagem de impacto, ritmo assimétrico, narrativa da oficina e módulos de conversão mais completos.

### Camada de tema
O tema é independente do template e dos dados comerciais. Deve suportar:
- Paletas predefinidas selecionáveis.
- Personalização manual de cores, com validação de contraste.
- Tokens semânticos: primary, accent, surface, text e muted.
- Fallback seguro para oficinas existentes sem configuração.
- Prévia instantânea antes de salvar.

Paletas iniciais sugeridas:
- **Oficina clássica:** grafite azulado, laranja e branco.
- **Performance:** azul profundo, azul elétrico e carvão.
- **Racing:** preto, vermelho e branco.
- **Técnica:** azul petróleo, ciano e cinza claro.
- **Clean:** branco, grafite e azul aço.

A paleta é uma sugestão inicial; a personalização manual pode ajustar os tokens, respeitando contraste e legibilidade.

### Persistência
A configuração deve ser armazenada separadamente das informações comerciais, em campo JSONB versionado na oficina ou entidade equivalente aprovada. Não usar campos de conteúdo para guardar preferências visuais. A alteração do banco deve seguir o fluxo gerenciado pelo Lovable; não editar migrations manualmente.

### Critérios de aceite
- Trocar template não altera conteúdo, tema ou serviços.
- Trocar paleta não altera conteúdo ou template.
- Personalização manual reflete na prévia em tempo real.
- Tema é persistido por oficina e compartilhado entre prévia e site publicado.
- Configuração inválida ou ausente usa fallback seguro.
- Contraste, foco, responsividade e reduced motion verificados.


## Sistema híbrido de templates e temas

A direção aprovada é **híbrida**: os três modelos compartilham tokens, padrões de interação e componentes fundamentais, mas usam composições próprias.

- **Essencial:** compacto, mobile-first, chamada de contato imediata e serviços em lista.
- **Profissional:** hero dividido, especialidades, serviços em cards e diferenciais.
- **Premium:** hero editorial com fotografia de impacto, tipografia ampla e ritmo visual mais expressivo.

A camada de tema é independente do template e dos dados da oficina. Ela oferece paletas prontas e personalização manual de cores e tipografia. O renderer resolve configurações ausentes ou inválidas para a paleta padrão azul-oficina. A prévia e o site publicado usam o mesmo renderer e o mesmo tema persistido em `workshops.site_theme`.

Paletas iniciais: Azul oficina, Clássica, Racing, Técnica e Clean. A configuração é versionada (`version: 1`) para permitir evolução sem misturar preferências visuais com conteúdo comercial.


## Direção visual dos sites públicos — Automotive Precision

Os sites das oficinas usam uma linguagem visual automotiva de precisão: fotografia de oficina/veículo como elemento principal, superfícies profundas, acento técnico configurável e CTAs de contato claramente identificáveis.

### Composição por plano
- **Essencial:** hero compacto, proposta direta, foto de apoio e lista objetiva de serviços. Prioriza carregamento rápido e contato.
- **Profissional:** hero assimétrico com imagem dominante, grade de serviços, banner de manutenção preventiva, diferenciais e contato.
- **Premium:** hero editorial de grande escala, fotografia como protagonista, hierarquia tipográfica expressiva, serviços em destaque, narrativa da oficina, galeria e conversão.

### Tokens de site
- `--site-bg`, `--site-primary`, `--site-surface`, `--site-accent`, `--site-text`, `--site-muted`.
- WhatsApp usa verde semântico dedicado (`#16A34A)), independente do acento da marca, para manter o reconhecimento da ação.
- Botões e links devem ter foco visível, estado ativo e área de toque confortável.
- Contraste mínimo WCAG AA como referência; não usar texto sobre fotografia sem camada de contraste.

### Conversão e conteúdo
- Cada serviço pode abrir uma conversa de WhatsApp com o nome daquele serviço já preenchido.
- Informações opcionais (galeria, endereço, diferenciais) só aparecem quando cadastradas; não inventar métricas, garantias ou credenciais.
- A manutenção preventiva é um bloco editorial de conteúdo, não uma promessa de serviço específico.
- Formulário de contato continua disponível como alternativa ao WhatsApp.

### Movimento e acessibilidade
- Header sticky com navegação móvel acessível e seção ativa.
- Microinterações rápidas, focadas em feedback, sem animações contínuas decorativas.
- Respeitar `prefers-reduced-motion`; evitar parallax e rastreamento do cursor que prejudiquem desempenho ou navegação.
- Imagens fora do hero usam carregamento lazy; imagem principal prioriza carregamento.
