# Arquitetura do Sistema — Aplicativo de Tarefas Domésticas

**Status:** Para Validação  
**Base Funcional:** [EF_app_tarefas.md](file:///c:/Users/aless/OneDrive/Documentos/antigravity/app_familia/docs/EF_app_tarefas.md)  
**Data:** Dezembro de 2026

---

## 1. Visão Geral e Stack Tecnológica

Para atender aos requisitos de publicação web/mobile-first na **Vercel**, banco de dados e autenticação no **Supabase** e versionamento no **GitHub**, a arquitetura adotada é baseada em uma **PWA (Progressive Web App)** moderna com renderização híbrida e segurança centrada no banco de dados.

| Camada | Tecnologia | Justificativa |
| :--- | :--- | :--- |
| **Frontend / Web App** | **Next.js (App Router) + TypeScript** | Suporte nativo na Vercel, Server Actions/API Routes seguras e excelente performance em dispositivos móveis. |
| **Estilização / UI** | **Tailwind CSS + Lucide Icons** | Agilidade para construir interfaces distintas (painel administrativo limpo para os pais e painel gamificado para as filhas). |
| **Experiência Mobile** | **PWA (Web App Manifest + Service Worker)** | Permite instalar o site na tela inicial do celular como um app e receber notificações Web Push sem precisar publicar nas lojas. |
| **Backend / Banco / Auth** | **Supabase (PostgreSQL + Auth + Storage)** | Banco relacional robusto com **Row Level Security (RLS)**, autenticação integrada e armazenamento privado de fotos. |
| **Hospedagem e CI/CD** | **Vercel + GitHub** | Deploy automático a cada push na branch `main` e *Preview Deployments* automáticos para Pull Requests. |

---

## 2. Diagrama de Arquitetura

```mermaid
flowchart TD
    User["Usuários (Pais e Filhas via Celular/Browser)"] -->|"HTTPS / PWA"| Vercel["Vercel (Next.js App Router)"]
    Vercel -->|"Server Actions / API Routes"| SupaAuth["Supabase Auth (JWT)"]
    Vercel -->|"Queries com RLS"| SupaDB["Supabase PostgreSQL"]
    User -->|"Upload/Download via Signed URL"| SupaStorage["Supabase Storage (Bucket Privado)"]
    SupaDB -->|"Database Webhook / Trigger"| Notif["Serviço de Notificações (Web Push)"]
    Cron["Vercel Cron (Resumo Diário)"] -->|"Consulta Consolidada"| SupaDB
    Cron -->|"Envia Resumo"| Notif
```

---

## 3. Modelo de Dados (PostgreSQL / Supabase)

As tabelas principais serão criadas no schema `public` com integridade referencial e migrations versionadas no GitHub (`supabase/migrations/`).

1. **`profiles`** (estende `auth.users`)
   - `id` (`uuid`, PK, FK -> `auth.users.id`)
   - `role` (`text`: `'admin'` | `'child'`)
   - `display_name` (`text`)
   - `avatar_id` (`text`)
   - `points_balance` (`integer`, default `0`)
   - `created_at` (`timestamptz`)

2. **`tasks`** (catálogo de tarefas configuradas pelos pais)
   - `id` (`uuid`, PK)
   - `title` (`text`)
   - `description` (`text`, opcional)
   - `complexity` (`text`: `'simple'` | `'moderate'` | `'complex'`)
   - `points` (`integer`: `10`, `25` ou `50`)
   - `is_active` (`boolean`, default `true`)
   - `created_by` (`uuid`, FK -> `profiles.id`)
   - `created_at` (`timestamptz`)

3. **`task_submissions`** (execuções e validações)
   - `id` (`uuid`, PK)
   - `task_id` (`uuid`, FK -> `tasks.id`)
   - `child_id` (`uuid`, FK -> `profiles.id`)
   - `status` (`text`: `'pending_review'` | `'approved'` | `'partial'` | `'rejected'`)
   - `photo_path` (`text` — caminho no bucket privado)
   - `points_awarded` (`integer`, default `0`)
   - `parent_note` (`text`, opcional — observação/feedback dos pais)
   - `submitted_at` (`timestamptz`)
   - `reviewed_at` (`timestamptz`, opcional)
   - `reviewed_by` (`uuid`, FK -> `profiles.id`, opcional)

4. **`badges` e `user_badges`** (medalhas virtuais)
   - `badges`: `id`, `name`, `description`, `icon`, `criteria_points`
   - `user_badges`: `id`, `child_id`, `badge_id`, `unlocked_at`

5. **`push_subscriptions`** (notificações Web Push)
   - `id` (`uuid`, PK)
   - `user_id` (`uuid`, FK -> `profiles.id`)
   - `subscription_json` (`jsonb`)
   - `created_at` (`timestamptz`)

---

## 4. Modelo de Segurança (Autenticação, RLS e Storage)

A segurança é aplicada em **múltiplas camadas** para garantir que as filhas não consigam alterar pontuações ou acessar dados/fotos indevidos, mesmo que tentem manipular requisições no navegador.

### 4.1 Autenticação
- **Supabase Auth** com sessão baseada em **JWT** armazenada em cookies `HttpOnly` (via `@supabase/ssr` no Next.js).
- Após o login, o middleware do Next.js verifica o `role` do usuário em `profiles` e redireciona automaticamente:
  - `'admin'` -> Painel dos Pais (`/admin`)
  - `'child'` -> Painel da Filha (`/app`)

### 4.2 Row Level Security (RLS) no PostgreSQL
Todas as tabelas terão RLS **ativado por padrão**:
- **`profiles`**: Usuários leem apenas o próprio perfil; `'admin'` pode ler todos os perfis da família. Ninguém altera `points_balance` diretamente pelo client.
- **`tasks`**: Todos os usuários autenticados podem ler tarefas com `is_active = true`; apenas `'admin'` pode criar, editar ou desativar tarefas.
- **`task_submissions`**:
  - `'child'` pode **inserir** apenas submissões com `child_id = auth.uid()` e `status = 'pending_review'`, e **ler** apenas as próprias submissões.
  - `'admin'` pode **ler** todas as submissões e **atualizar** a revisão.
- **Atualização Atômica de Pontos**: A aprovação/rejeição é feita por uma **Database Function (RPC)** `review_submission(...)` com `SECURITY DEFINER` que valida se `role = 'admin'`, atualiza `status`, `points_awarded`, `parent_note` e soma os pontos em `profiles.points_balance` dentro de uma única transação.

### 4.3 Armazenamento Seguro de Fotos (Supabase Storage)
- Bucket **`task-proofs`** configurado como **Privado** (sem URLs públicas).
- **Upload**: A filha envia a foto comprimida no navegador para o caminho `{child_id}/{submission_id}.jpg` usando política RLS de Storage que permite upload apenas na própria pasta (`auth.uid()`).
- **Visualização**: Os pais visualizam a foto por meio de **Signed URLs temporárias** (ex.: válidas por 60 segundos) geradas sob demanda no servidor.

---

## 5. Sistema Duplo de Notificações

1. **Alertas Instantâneos (Tempo Real):**
   - Ao inserir uma nova linha em `task_submissions`, uma Route Handler segura no Next.js (ou Supabase Edge Function) dispara uma notificação **Web Push (protocolo VAPID)** para os dispositivos registrados dos administradores (`role = 'admin'`).
2. **Resumo Diário:**
   - Um **Vercel Cron Job** (configurado em `vercel.json`, executando diariamente no fim do dia) consulta as tarefas concluídas, pendentes e o saldo do dia no Supabase e envia uma notificação consolidada para os pais.

---

## 6. Versionamento (GitHub) e Deploy (Vercel)

### 6.1 Estrutura Sugerida do Repositório
```text
app_familia/
├── docs/                  # Especificação funcional e arquitetura
├── supabase/
│   └── migrations/        # Scripts SQL versionados (tabelas, RLS, RPCs)
├── src/
│   ├── app/               # Rotas Next.js (login, /app, /admin, /api)
│   ├── components/        # Componentes de UI (barra de progresso, cards, etc.)
│   └── lib/
│       └── supabase/      # Clientes SSR (server.ts, client.ts, middleware.ts)
├── public/                # Ícones PWA e manifest.json
├── .env.example           # Modelo de variáveis (sem segredos)
└── vercel.json            # Configuração de Cron Jobs
```

### 6.2 Gestão de Segredos e Fluxo de Deploy
- **Nunca commitar** `.env.local` no GitHub (garantido via `.gitignore`).
- **Variáveis públicas** (configuradas na Vercel): `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- **Variáveis privadas** (apenas no servidor/Vercel): `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PRIVATE_KEY` e `CRON_SECRET`.
- **Fluxo Git**: Desenvolvimento em branches de *feature* com Pull Requests (gerando *Preview Deployments* automáticos na Vercel) e merge para `main` para publicação em produção.

---

## 7. Próximos Passos (Após Validação)

1. Aprovação desta arquitetura pelo usuário.
2. Inicialização do projeto Next.js + Tailwind + `@supabase/ssr` no repositório.
3. Criação do projeto no Supabase e aplicação das *migrations* iniciais (tabelas, RLS e bucket privado).
4. Configuração do repositório no GitHub e conexão com a Vercel.
