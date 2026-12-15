# AUTOSITES — Visão e Requisitos do Produto
**Versão 1.0 | Escopo inicial**

## Visão
Plataforma SaaS para uma oficina cadastrar seu negócio, configurar informações e publicar um site profissional a partir de templates especializados, sem programação.

**Público inicial:** oficinas mecânicas gerais no Brasil.  
**Modelo comercial:** assinatura mensal.  
**Proposta:** presença digital simples, especializada e orientada à geração de contatos.

## Problema
Muitas oficinas dependem de indicações e redes sociais, não possuem site organizado e têm dificuldade para apresentar serviços, localização, horários e credibilidade durante a pesquisa do consumidor.

## Objetivos
1. Permitir cadastro e criação de oficina.
2. Guiar configuração das informações essenciais.
3. Oferecer três templates: Essencial, Profissional e Premium.
4. Gerar site público responsivo com subdomínio AUTOSITES.
5. Facilitar contato via WhatsApp e formulários.
6. Oferecer gestão e métricas progressivamente.

## Fora do MVP
Marketplace, ERP, estoque, emissão fiscal, aplicativo nativo, editor livre de páginas, garantia de ranqueamento e CRM avançado.

## Personas
**Proprietário:** quer apresentar o negócio profissionalmente, mas não sabe programar.  
**Cliente:** quer verificar serviços, localização, horário e entrar em contato.  
**Administrador AUTOSITES:** gerencia contas, planos, templates, suporte, domínios e operação.

## Jornada principal
1. Visitante acessa landing page.
2. Conhece benefícios e exemplos.
3. Cria conta.
4. Cadastra oficina.
5. Preenche contato, endereço e horários.
6. Cadastra especialidades e serviços.
7. Envia logotipo e imagens.
8. Escolhe template e opções visuais.
9. Visualiza prévia.
10. Seleciona plano e conclui assinatura conforme política comercial.
11. Publica em subdomínio.
12. Acompanha contatos e métricas.

O onboarding deve salvar progresso e permitir retomada. Campos opcionais não devem bloquear o usuário.

## Requisitos funcionais

### Conta e acesso
Cadastro, login, recuperação de acesso e verificação conforme política definida. Um usuário poderá futuramente administrar mais de uma oficina. Papéis e permissões por oficina. Exclusão e retenção conforme LGPD.

### Oficina
Nome comercial, descrição, telefone, WhatsApp, e-mail, redes sociais, endereço, coordenadas confirmadas pelo usuário, horários, especialidades, logotipo, galeria e dados de SEO.

### Serviços
Nome, descrição, categoria, imagem opcional, ordenação e ativação. Não assumir preços ou disponibilidade não fornecidos.

### Templates
Três templates distintos, dados compartilhados, pré-visualização responsiva, troca sem perda de dados e recursos controlados por entitlements no backend.

### Site público
Subdomínio, seções de apresentação/serviços/sobre/localização/contato, botão WhatsApp, formulário validado e protegido contra spam, SEO técnico, sitemap, canonical, dados estruturados aplicáveis, página 404 e tratamento de site não publicado.

### Leads
Registrar origem, data e consentimento aplicável. Exibir contatos no painel e notificar a oficina por canal configurado. Isolamento entre tenants obrigatório.

### Métricas
Visitas, cliques no WhatsApp e envios de formulário. Definir privacidade, retenção e consentimento antes de analytics não essencial. Distinguir dados reais de demonstração.

### Planos e cobrança
Assinatura mensal, matriz de recursos, estados de assinatura e webhooks idempotentes e verificados. Não confiar em flags de plano enviadas pelo navegador.

## Planos propostos (preços ainda não aprovados)
- Essencial: site e recursos básicos.
- Profissional: recursos adicionais de apresentação e captação.
- Premium: personalização e recursos avançados.

Definir preços, limites e benefícios antes da integração de cobrança.

## Requisitos não funcionais
Isolamento multi-tenant, segurança, mobile-first, acessibilidade, SEO, performance, otimização de imagens, observabilidade, backups, LGPD e testes automatizados.

## Critérios de aceite do MVP
- Usuário cria conta e oficina.
- Dados persistem no tenant correto.
- Configura informações e serviços.
- Faz upload validado de logo/fotos.
- Escolhe entre três templates.
- Prévia reflete dados cadastrados.
- Site publicado abre em subdomínio e funciona no celular.
- WhatsApp e formulário funcionam.
- Um tenant não lê nem altera dados de outro.
- Páginas públicas têm metadados básicos.
- Estados loading, empty, success e error tratados.

## Métricas
Conversão visitante-cadastro, início e conclusão do onboarding, tempo até publicação, publicação-primeiro contato, ativação, retenção, cancelamentos e cliques de contato.

## Riscos
Escopo excessivo, domínios personalizados complexos, RLS mal implementada, imagens pesadas, promessa exagerada de SEO, custos de mapas/storage/e-mail/cobrança e suporte elevado. Mitigar com MVP delimitado, templates estruturados e testes de segurança.
