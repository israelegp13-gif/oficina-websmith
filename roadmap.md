# Auditoria de autenticação

- [x] Inspecionar sessão, Google, recuperação, logout e páginas privadas.
- [ ] Corrigir retorno público do Google, validação de recuperação e sincronização da sessão.
- [ ] Proteger páginas antes da renderização e limpar dados ao sair.
- [ ] Executar testes, verificação de tipos e inspeção no navegador.
- [ ] Informar limites dos testes reais de Google e e-mail.

Solução: manter o cliente e armazenamento gerenciados, modificar apenas fluxos de autenticação e preservar dados/RLS.

# Entrega 1 — Motor de Publicação

- [ ] Extrair renderer compartilhado sem expor controles privados.
- [ ] Endurecer consultas, leads e eventos públicos por slug e status.
- [ ] Criar site público SSR em /oficina/<slug> com SEO e estados seguros.
- [ ] Implementar publicar/despublicar autenticado no painel.
- [ ] Cobrir contratos, autorização e acesso cruzado com testes.
- [ ] Revisar navegador, responsividade, cache de mídia e CI do PR.

A validação ponta a ponta com dois tenants depende de oficinas de teste autorizadas; nenhum dado real será alterado.
