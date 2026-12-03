-- Migration 0002: Bucket privado 'task-proofs' e políticas de acesso no Supabase Storage

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'task-proofs',
  'task-proofs',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Filha só pode enviar fotos para a própria pasta: {child_id}/{arquivo}.jpg
create policy "task_proofs_insert_own_folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'task-proofs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Filha vê apenas suas próprias fotos; administradores veem todas (via Signed URL)
create policy "task_proofs_select_own_or_admin"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'task-proofs'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_admin()
    )
  );

-- Apenas administradores podem remover fotos do bucket
create policy "task_proofs_delete_admin"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'task-proofs'
    and public.is_admin()
  );
