-- Execute apenas este trecho no SQL Editor do Supabase para adicionar a coluna de capa na tabela já existente:
-- https://supabase.com/dashboard/project/wnkxberpbqsmwfmhnxjp/sql/new

alter table public.books
  add column if not exists capa_url text;
