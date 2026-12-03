# Guia de Configuração e Deploy (Supabase + GitHub + Vercel)

## 1. Configurar o Supabase
1. Crie um projeto no [Supabase](https://supabase.com).
2. No **SQL Editor**, execute na ordem os dois arquivos de migration:
   - [202612020001_initial_schema.sql](file:///c:/Users/aless/OneDrive/Documentos/antigravity/app_familia/supabase/migrations/202612020001_initial_schema.sql)
   - [202612020002_storage_bucket.sql](file:///c:/Users/aless/OneDrive/Documentos/antigravity/app_familia/supabase/migrations/202612020002_storage_bucket.sql)
3. Em **Authentication → Users**, crie os usuários da família (pais e filhas).
4. Em **Table Editor → `profiles`**, insira o perfil correspondente para cada `id` de usuário criado:
   - Pais: `role = 'admin'`, `display_name = 'Pai'` (ou `'Mãe'`)
   - Filhas: `role = 'child'`, `display_name = 'Nome da Filha'`

## 2. Gerar Chaves VAPID (Notificações Web Push)
No terminal, execute:
```bash
npx web-push generate-vapid-keys
```
Guarde a **Public Key** e a **Private Key**.

## 3. Versionar no GitHub
```bash
git init
git add .
git commit -m "feat: versao inicial do aplicativo de tarefas da familia"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/app-familia.git
git push -u origin main
```

## 4. Publicar na Vercel
1. Acesse [vercel.com](https://vercel.com) e importe o repositório do GitHub.
2. Em **Environment Variables**, configure todas as variáveis listadas em [.env.example](file:///c:/Users/aless/OneDrive/Documentos/antigravity/app_familia/.env.example):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY`
   - `VAPID_SUBJECT`
   - `CRON_SECRET`
3. Clique em **Deploy**. O Cron Job do resumo diário (`vercel.json`) será ativado automaticamente em produção.
