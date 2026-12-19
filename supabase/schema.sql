-- ============================================================================
-- KPSS Cepte - Supabase PostgreSQL Veritabanı Şeması ve RLS Politikaları
-- ============================================================================
-- Kullanım:
-- 1. Supabase Dashboard > SQL Editor bölümünü açın.
-- 2. Önce bu dosyanın (schema.sql) tamamını yapıştırıp çalıştırın.
-- 3. Ardından örnek ders, konu ve soruları eklemek için seed.sql dosyasını çalıştırın.
-- ============================================================================

-- UUID üretimi için (Supabase projelerinde varsayılan olarak etkindir)
create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (Kullanıcı profilleri ve çalışma tercihleri)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  daily_goal integer not null default 20 check (daily_goal >= 5 and daily_goal <= 500),
  notifications_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Yeni kullanıcı kaydolduğunda otomatik profil oluştur
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- updated_at otomatik güncelleme
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. SUBJECTS (Dersler)
-- ----------------------------------------------------------------------------
create table if not exists public.subjects (
  id text primary key,
  title text not null,
  group_id text not null,
  group_title text not null,
  icon text not null default 'book-outline',
  color_key text not null default 'tarih',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. TOPICS (Konu başlıkları)
-- ----------------------------------------------------------------------------
create table if not exists public.topics (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  title text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_topics_subject_id on public.topics(subject_id);

-- ----------------------------------------------------------------------------
-- 4. QUESTIONS (Sorular)
-- ----------------------------------------------------------------------------
create table if not exists public.questions (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  topic_id text not null references public.topics(id) on delete cascade,
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_answer text not null check (correct_answer in ('A', 'B', 'C', 'D')),
  explanation text not null,
  difficulty text not null default 'orta' check (difficulty in ('kolay', 'orta', 'zor')),
  created_at timestamptz not null default now()
);

create index if not exists idx_questions_subject_id on public.questions(subject_id);
create index if not exists idx_questions_topic_id on public.questions(topic_id);

-- ----------------------------------------------------------------------------
-- 5. FAVORITES (Kullanıcı favori soruları)
-- ----------------------------------------------------------------------------
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, question_id)
);

create index if not exists idx_favorites_user_id on public.favorites(user_id);

-- ----------------------------------------------------------------------------
-- 6. TEST_SESSIONS (Tamamlanan test oturumları)
-- ----------------------------------------------------------------------------
create table if not exists public.test_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id text references public.subjects(id) on delete set null,
  topic_id text references public.topics(id) on delete set null,
  mode text not null default 'mixed' check (mode in ('subject', 'topic', 'mixed', 'favorites', 'mistakes')),
  title text not null,
  total_questions integer not null check (total_questions >= 0),
  correct_count integer not null default 0 check (correct_count >= 0),
  wrong_count integer not null default 0 check (wrong_count >= 0),
  empty_count integer not null default 0 check (empty_count >= 0),
  duration_seconds integer not null default 0 check (duration_seconds >= 0),
  score_percent numeric(5, 2) not null default 0,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_test_sessions_user_id on public.test_sessions(user_id, completed_at desc);

-- ----------------------------------------------------------------------------
-- 7. USER_ANSWERS (Kullanıcı soru cevapları ve tekrar çözüm kayıtları)
-- ----------------------------------------------------------------------------
create table if not exists public.user_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid references public.test_sessions(id) on delete cascade,
  question_id text not null references public.questions(id) on delete cascade,
  selected_answer text not null check (selected_answer in ('A', 'B', 'C', 'D')),
  is_correct boolean not null,
  is_retry boolean not null default false,
  answered_at timestamptz not null default now()
);

create index if not exists idx_user_answers_user_id on public.user_answers(user_id, answered_at desc);
create index if not exists idx_user_answers_question_id on public.user_answers(user_id, question_id);
create index if not exists idx_user_answers_session_id on public.user_answers(session_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLİTİKALARI
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.questions enable row level security;
alter table public.favorites enable row level security;
alter table public.test_sessions enable row level security;
alter table public.user_answers enable row level security;

-- Genel müfredat ve sorular: herkes okuyabilir
drop policy if exists "Dersler herkese açık" on public.subjects;
create policy "Dersler herkese açık"
  on public.subjects for select
  to anon, authenticated
  using (true);

drop policy if exists "Konular herkese açık" on public.topics;
create policy "Konular herkese açık"
  on public.topics for select
  to anon, authenticated
  using (true);

drop policy if exists "Sorular herkese açık" on public.questions;
create policy "Sorular herkese açık"
  on public.questions for select
  to anon, authenticated
  using (true);

-- Profiles: kullanıcı yalnızca kendi profilini okuyabilir/ekleyebilir/güncelleyebilir
drop policy if exists "Kullanıcı kendi profilini okuyabilir" on public.profiles;
create policy "Kullanıcı kendi profilini okuyabilir"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Kullanıcı kendi profilini ekleyebilir" on public.profiles;
create policy "Kullanıcı kendi profilini ekleyebilir"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Kullanıcı kendi profilini güncelleyebilir" on public.profiles;
create policy "Kullanıcı kendi profilini güncelleyebilir"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Favorites: kullanıcı yalnızca kendi favorilerini yönetebilir
drop policy if exists "Kullanıcı kendi favorilerini okuyabilir" on public.favorites;
create policy "Kullanıcı kendi favorilerini okuyabilir"
  on public.favorites for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Kullanıcı kendi favorisini ekleyebilir" on public.favorites;
create policy "Kullanıcı kendi favorisini ekleyebilir"
  on public.favorites for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Kullanıcı kendi favorisini silebilir" on public.favorites;
create policy "Kullanıcı kendi favorisini silebilir"
  on public.favorites for delete
  to authenticated
  using (auth.uid() = user_id);

-- Test Sessions: kullanıcı yalnızca kendi test oturumlarına erişebilir
drop policy if exists "Kullanıcı kendi testlerini okuyabilir" on public.test_sessions;
create policy "Kullanıcı kendi testlerini okuyabilir"
  on public.test_sessions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Kullanıcı kendi testini ekleyebilir" on public.test_sessions;
create policy "Kullanıcı kendi testini ekleyebilir"
  on public.test_sessions for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Kullanıcı kendi testini silebilir" on public.test_sessions;
create policy "Kullanıcı kendi testini silebilir"
  on public.test_sessions for delete
  to authenticated
  using (auth.uid() = user_id);

-- User Answers: kullanıcı yalnızca kendi cevaplarına erişebilir
drop policy if exists "Kullanıcı kendi cevaplarını okuyabilir" on public.user_answers;
create policy "Kullanıcı kendi cevaplarını okuyabilir"
  on public.user_answers for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Kullanıcı kendi cevabını ekleyebilir" on public.user_answers;
create policy "Kullanıcı kendi cevabını ekleyebilir"
  on public.user_answers for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Kullanıcı kendi cevabını silebilir" on public.user_answers;
create policy "Kullanıcı kendi cevabını silebilir"
  on public.user_answers for delete
  to authenticated
  using (auth.uid() = user_id);

-- Rol bazlı yetki tanımları
grant select on public.subjects, public.topics, public.questions to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, delete on public.favorites, public.test_sessions, public.user_answers to authenticated;
