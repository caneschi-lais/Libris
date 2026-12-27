-- Execute este script no SQL Editor do Supabase:
-- https://supabase.com/dashboard/project/wnkxberpbqsmwfmhnxjp/sql/new

create table if not exists public.books (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  titulo text not null,
  autor text not null,
  tipo_midia text not null check (tipo_midia in ('Livro', 'HQ', 'Mangá', 'Audiobook')),
  total_paginas integer not null check (total_paginas >= 1),
  status_leitura text not null check (status_leitura in ('Não Lido', 'Lendo', 'Lido')),
  pagina_atual integer not null default 0 check (pagina_atual >= 0),
  data_inicio text,
  data_termino text,
  possui_o_livro boolean not null default false,
  formato text,
  e_colecao boolean not null default false,
  nome_colecao text,
  volume_colecao text,
  capa_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Índice para performance de leitura e RLS por usuário
create index if not exists idx_books_user_created
  on public.books (user_id, created_at);

-- Ativa Row Level Security (RLS)
alter table public.books enable row level security;

-- Garante permissões na Data API apenas para usuários autenticados
grant select, insert, update, delete on table public.books to authenticated;

-- Políticas de isolamento por usuário
drop policy if exists "books_select_own" on public.books;
create policy "books_select_own"
  on public.books
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "books_insert_own" on public.books;
create policy "books_insert_own"
  on public.books
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "books_update_own" on public.books;
create policy "books_update_own"
  on public.books
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "books_delete_own" on public.books;
create policy "books_delete_own"
  on public.books
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ============================================================
-- SISTEMA DE CONQUISTAS (BADGES) INDIVIDUAIS POR USUÁRIO
-- ============================================================

-- 1. Catálogo de conquistas (nome, descrição e foto do badge)
create table if not exists public.achievements (
  id text primary key,
  nome text not null,
  descricao text not null,
  imagem text not null,
  emoji text not null default '🏆',
  meta integer not null default 1 check (meta >= 1),
  created_at timestamptz not null default now()
);

alter table public.achievements enable row level security;

grant select on table public.achievements to authenticated;

drop policy if exists "achievements_select_authenticated" on public.achievements;
create policy "achievements_select_authenticated"
  on public.achievements
  for select
  to authenticated
  using (true);

-- Popula os 45 badges oficiais do Libris
insert into public.achievements (id, nome, descricao, imagem, meta) values
  ('jornada', 'Iniciando a Jornada', 'Concluiu sua primeira leitura no sistema.', 'jornada.webp', 1),
  ('gigante', 'Devorador de Gigantes', 'Concluiu um livro ou mídia com mais de 500 páginas/minutos.', 'gigante.webp', 500),
  ('veloz', 'Veloz e Furioso', 'Começou e terminou uma obra inteira no mesmo dia.', 'veloz.webp', 1),
  ('ecletico', 'Leitor Eclético', 'Concluiu pelo menos uma obra de cada tipo de mídia (Livro, HQ, Mangá e Audiobook).', 'ecletico.webp', 4),
  ('maratonista', 'Maratonista Literário', 'Concluiu 3 ou mais livros em um único mês.', 'maratonista.webp', 3),
  ('colecionador', 'Colecionador Sênior', 'Adicionou 10 ou mais livros à sua coleção pessoal.', 'colecionador.webp', 10),
  ('sagas', 'Mestre das Sagas', 'Demonstrou compromisso ao concluir pelo menos 3 volumes de uma mesma coleção.', 'sagas.webp', 3),
  ('ouvinte', 'Ouvinte por Excelência', 'Devorou histórias através dos fones de ouvido, concluindo 5 audiobooks.', 'ouvinte.webp', 5),
  ('digital', 'Bibliotecário do Futuro', 'Sua estante digital está expandindo! Possui mais de 15 livros no formato digital.', 'digital.webp', 15),
  ('fa', 'Fã de Carteirinha', 'Se aprofundou na escrita de um autor específico, lendo 3 ou mais obras dele.', 'fa.webp', 3),
  ('montanha', 'Escalador de Montanhas', 'Alcançou a impressionante marca histórica de 5.000 páginas/minutos lidas no sistema.', 'montanha.webp', 5000),
  ('desejos', 'Sonhador Planejado', 'Alimenta sua lista de desejos constantemente, mapeando o que quer ler no futuro.', 'desejos.webp', 10),
  ('fisico', 'Colecionador Físico', 'Prefere o cheiro do papel! Possui 15 ou mais livros no formato físico.', 'fisico.webp', 15),
  ('quadrinhos', 'Fanático por Quadrinhos', 'Concluiu 5 ou mais obras do tipo HQ ou Mangá.', 'quadrinhos.webp', 5),
  ('leitor_assiduo', 'Leitor Assíduo', 'Concluiu 5 obras e transformou a leitura em hábito.', 'leitor_assiduo.webp', 5),
  ('dez_livros', 'Dez Passos na Estante', 'Atingiu a marca de 10 obras concluídas no Libris.', 'dez_livros.webp', 10),
  ('vinte_cinco_livros', 'Guardião da Biblioteca', 'Concluiu 25 leituras e construiu uma bagagem literária respeitável.', 'vinte_cinco_livros.webp', 25),
  ('cinquenta_livros', 'Mestre Leitor', 'Alcançou a marca impressionante de 50 obras concluídas.', 'cinquenta_livros.webp', 50),
  ('cem_livros', 'Lenda Literária', 'Entrou para o hall dos lendários ao concluir 100 obras no sistema.', 'cem_livros.webp', 100),
  ('mil_paginas', 'Mil Páginas de História', 'Ultrapassou a marca das primeiras 1.000 páginas ou minutos lidos.', 'mil_paginas.webp', 1000),
  ('dez_mil_paginas', 'Viajante dos Dez Mil', 'Acumulou 10.000 páginas ou minutos lidos ao longo da sua jornada.', 'dez_mil_paginas.webp', 10000),
  ('vinte_cinco_mil_paginas', 'Arquivista Supremo', 'Atingiu o feito épico de 25.000 páginas ou minutos lidos.', 'vinte_cinco_mil_paginas.webp', 25000),
  ('cinquenta_mil_paginas', 'Oceano de Palavras', 'Navegou por incríveis 50.000 páginas ou minutos de leitura.', 'cinquenta_mil_paginas.webp', 50000),
  ('calhamaco', 'Domador de Calhamaços', 'Concluiu uma obra monumental com 800 páginas ou mais.', 'calhamaco.webp', 800),
  ('bolso', 'Leitura de Bolso', 'Concluiu uma obra curta e objetiva com até 120 páginas.', 'bolso.webp', 1),
  ('sprint', 'Sprint Literário', 'Concluiu uma leitura em até 3 dias entre a data de início e término.', 'sprint.webp', 1),
  ('furia_mensal', 'Fúria Mensal', 'Concluiu 5 ou mais obras dentro de um único mês.', 'furia_mensal.webp', 5),
  ('ano_produtivo', 'Ano Produtivo', 'Concluiu 12 ou mais obras em um único ano civil.', 'ano_produtivo.webp', 12),
  ('ano_epico', 'Ano Épico', 'Superou todas as expectativas ao concluir 24 ou mais obras no mesmo ano.', 'ano_epico.webp', 24),
  ('constancia', 'Constância Absoluta', 'Concluiu pelo menos 1 obra em cada um dos 12 meses de um mesmo ano.', 'constancia.webp', 12),
  ('multitarefa', 'Multitarefa Literário', 'Está acompanhando 3 ou mais obras simultaneamente com o status "Lendo".', 'multitarefa.webp', 3),
  ('sem_pressa', 'Leitura sem Pressa', 'Apreciou cada página com calma e concluiu uma obra após 60 dias ou mais.', 'sem_pressa.webp', 1),
  ('virada_ano', 'Virada de Ano', 'Começou uma leitura em um ano e a concluiu no ano seguinte.', 'virada_ano.webp', 1),
  ('classico_livros', 'Clássico das Páginas', 'Concluiu 10 ou mais obras no formato tradicional de Livro.', 'classico_livros.webp', 10),
  ('heroi_hqs', 'Herói dos Quadrinhos', 'Concluiu 5 ou mais HQs na sua estante.', 'heroi_hqs.webp', 5),
  ('espirito_manga', 'Espírito Otaku', 'Concluiu 5 ou mais volumes de Mangá.', 'espirito_manga.webp', 5),
  ('lenda_quadrinhos', 'Lenda dos Quadros', 'Concluiu 15 ou mais obras entre HQs e Mangás.', 'lenda_quadrinhos.webp', 15),
  ('frequencia_audio', 'Frequência Máxima', 'Concluiu 15 ou mais Audiobooks, transformando cada trajeto em história.', 'frequencia_audio.webp', 15),
  ('devorador_sagas', 'Devorador de Sagas', 'Concluiu pelo menos 5 volumes de uma mesma coleção.', 'devorador_sagas.webp', 5),
  ('explorador_colecoes', 'Explorador de Mundos', 'Registrou ou leu livros de 3 ou mais coleções diferentes.', 'explorador_colecoes.webp', 3),
  ('fa_incondicional', 'Fã Incondicional', 'Concluiu 5 ou mais obras de um mesmo autor favorito.', 'fa_incondicional.webp', 5),
  ('dez_autores', 'Caçador de Vozes', 'Concluiu obras de pelo menos 10 autores diferentes, ampliando seus horizontes.', 'dez_autores.webp', 10),
  ('acervo_cinquenta', 'Acervo em Expansão', 'Possui 50 ou mais livros cadastrados na sua coleção pessoal.', 'acervo_cinquenta.webp', 50),
  ('equilibrio_formatos', 'Equilíbrio Perfeito', 'Combina o melhor dos dois mundos: possui pelo menos 10 livros físicos e 10 digitais.', 'equilibrio_formatos.webp', 20),
  ('estante_zerada', 'Estante Zerada', 'Concluiu 100% de todos os livros que possui na estante (mínimo de 5 livros possuídos).', 'estante_zerada.webp', 5)
on conflict (id) do update set
  nome = excluded.nome,
  descricao = excluded.descricao,
  imagem = excluded.imagem,
  meta = excluded.meta;

-- 2. Conquistas desbloqueadas por cada usuário (isolamento total via RLS)
create table if not exists public.user_achievements (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

create index if not exists idx_user_achievements_user
  on public.user_achievements (user_id, achievement_id);

alter table public.user_achievements enable row level security;

grant select, insert, delete on table public.user_achievements to authenticated;

drop policy if exists "user_achievements_select_own" on public.user_achievements;
create policy "user_achievements_select_own"
  on public.user_achievements
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_achievements_insert_own" on public.user_achievements;
create policy "user_achievements_insert_own"
  on public.user_achievements
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_achievements_delete_own" on public.user_achievements;
create policy "user_achievements_delete_own"
  on public.user_achievements
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
