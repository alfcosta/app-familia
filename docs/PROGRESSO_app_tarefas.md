# Acompanhamento de Progresso — Aplicativo de Tarefas Domésticas

**Status:** Concluído (Todas as 7 Fases Finalizadas)  
**Documentos de Referência:**  
- [EF_app_tarefas.md](file:///c:/Users/aless/OneDrive/Documentos/antigravity/app_familia/docs/EF_app_tarefas.md)  
- [ARQUITETURA_app_tarefas.md](file:///c:/Users/aless/OneDrive/Documentos/antigravity/app_familia/docs/ARQUITETURA_app_tarefas.md)

> **Legenda:** `[ ]` Pendente | `[~]` Em andamento | `[x]` Concluído

---

## Fase 1: Fundação do Projeto e Infraestrutura
- [x] Inicializar projeto **Next.js (App Router)** com **TypeScript** e **Tailwind CSS**
- [x] Configurar estrutura de pastas (`src/app`, `src/components`, `src/lib/supabase`, `supabase/migrations`)
- [x] Configurar `.gitignore` e criar `.env.example` (garantindo que segredos não sejam versionados)
- [x] Configurar base de **PWA** (`manifest.json`, ícones e metadados mobile-first)

## Fase 2: Banco de Dados, Autenticação e Segurança (Supabase)
- [x] Criar migration inicial com as tabelas (`profiles`, `tasks`, `task_submissions`, `badges`, `user_badges`, `push_subscriptions`)
- [x] Configurar **Row Level Security (RLS)** em todas as tabelas para isolar permissões (`admin` vs `child`)
- [x] Criar função RPC atômica (`review_submission`) para validação e atualização segura de saldo de pontos
- [x] Definir configuração do bucket privado `task-proofs` no **Supabase Storage** com políticas de acesso
- [x] Configurar clientes `@supabase/ssr` (`client.ts`, `server.ts`, `middleware.ts`)

## Fase 3: Autenticação e Roteamento por Perfil
- [x] Construir tela de login segura (`/login`)
- [x] Implementar middleware de proteção de rotas e redirecionamento automático por perfil (`/admin` para pais e `/app` para filhas)
- [x] Implementar fluxo de logout e tratamento de sessão expirada

## Fase 4: Painel das Filhas (`/app`) — Experiência Gamificada
- [x] Criar cabeçalho com **avatar personalizável**, nome e saldo de pontos
- [x] Implementar **barra de progresso colorida** em tempo real
- [x] Exibir lista de tarefas pendentes organizadas por complexidade (10, 25 e 50 pontos)
- [x] Implementar fluxo de conclusão com captura/seleção de foto, compressão client-side e upload privado
- [x] Criar seção de **medalhas virtuais** desbloqueáveis e histórico de tarefas com observações dos pais

## Fase 5: Painel dos Pais (`/admin`) — Gestão e Validação Remota
- [x] Criar dashboard inicial com status diário de cada filha e contador de pendências
- [x] Implementar **fila de validação remota** com carregamento seguro da foto via *Signed URL*
- [x] Implementar ações de revisão (**aprovar integralmente**, **aprovar parcialmente** ou **não validar**) com campo obrigatório/opcional de **observação parental**
- [x] Criar tela de gerenciamento de tarefas (cadastrar, editar e ativar/desativar tarefas por nível de complexidade)
- [x] Criar visualização de histórico completo e relatórios de desempenho por filha

## Fase 6: Sistema Duplo de Notificações
- [x] Configurar Service Worker para recebimento de **Web Push (VAPID)**
- [x] Criar fluxo de permissão e registro de dispositivo para os administradores (`push_subscriptions`)
- [x] Implementar disparo de **alerta instantâneo** quando uma filha enviar tarefa com foto
- [x] Implementar endpoint e agendamento no `vercel.json` (**Vercel Cron Job**) para envio do **resumo diário**

## Fase 7: Testes, Versionamento (GitHub) e Deploy (Vercel)
- [x] Validar build de produção (`npm run build`), tipagem e lint
- [x] Testar fluxos completos de ponta a ponta (login, envio de foto, revisão, pontuação e notificações)
- [x] Preparar repositório GitHub e orientar configuração de variáveis de ambiente e deploy na Vercel
