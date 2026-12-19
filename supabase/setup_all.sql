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


-- ============================================================================
-- KPSS Cepte - Dersler, Konular ve KPSS Tarzı Özgün Çalışma Soruları (Seed)
-- ============================================================================
-- Toplam: 110 adet KPSS tarzı özgün çalışma sorusu
-- ============================================================================

insert into public.subjects (id, title, group_id, group_title, icon, color_key, is_active, sort_order) values
  ('tarih', 'Tarih', 'genel-kultur', 'Genel Kültür', 'hourglass-outline', 'tarih', true, 1),
  ('cografya', 'Coğrafya', 'genel-kultur', 'Genel Kültür', 'earth-outline', 'cografya', true, 2),
  ('vatandaslik', 'Vatandaşlık', 'genel-kultur', 'Genel Kültür', 'shield-checkmark-outline', 'vatandaslik', true, 3),
  ('turkce', 'Türkçe', 'genel-yetenek', 'Genel Yetenek', 'book-outline', 'turkce', false, 4),
  ('matematik', 'Matematik', 'genel-yetenek', 'Genel Yetenek', 'calculator-outline', 'matematik', false, 5)
on conflict (id) do update set title = excluded.title, is_active = excluded.is_active, sort_order = excluded.sort_order;

insert into public.topics (id, subject_id, title, sort_order) values
  ('tarih-islamiyet-oncesi', 'tarih', 'İslamiyet Öncesi Türk Tarihi', 1),
  ('tarih-ilk-turk-islam', 'tarih', 'İlk Türk İslam Devletleri', 2),
  ('tarih-osmanli', 'tarih', 'Osmanlı Tarihi', 3),
  ('tarih-osmanli-kultur', 'tarih', 'Osmanlı Kültür ve Medeniyeti', 4),
  ('tarih-kurtulus-savasi', 'tarih', 'Kurtuluş Savaşı', 5),
  ('tarih-ataturk-inkilap', 'tarih', 'Atatürk İlkeleri ve İnkılap Tarihi', 6),
  ('tarih-cagdas', 'tarih', 'Çağdaş Türk ve Dünya Tarihi', 7),
  ('cografya-konum', 'cografya', 'Türkiye''nin Coğrafi Konumu', 1),
  ('cografya-yer-sekilleri', 'cografya', 'Yer Şekilleri', 2),
  ('cografya-iklim', 'cografya', 'İklim ve Bitki Örtüsü', 3),
  ('cografya-nufus', 'cografya', 'Nüfus ve Yerleşme', 4),
  ('cografya-tarim', 'cografya', 'Tarım', 5),
  ('cografya-hayvancilik', 'cografya', 'Hayvancılık', 6),
  ('cografya-madenler', 'cografya', 'Madenler ve Enerji Kaynakları', 7),
  ('cografya-sanayi-ulasim', 'cografya', 'Sanayi ve Ulaşım', 8),
  ('vatandaslik-hukuk-temel', 'vatandaslik', 'Hukukun Temel Kavramları', 1),
  ('vatandaslik-anayasa', 'vatandaslik', 'Anayasa Hukuku', 2),
  ('vatandaslik-temel-haklar', 'vatandaslik', 'Temel Hak ve Özgürlükler', 3),
  ('vatandaslik-yasama', 'vatandaslik', 'Yasama', 4),
  ('vatandaslik-yurutme', 'vatandaslik', 'Yürütme', 5),
  ('vatandaslik-yargi', 'vatandaslik', 'Yargı', 6),
  ('vatandaslik-idare', 'vatandaslik', 'İdare Hukuku', 7)
on conflict (id) do update set title = excluded.title, sort_order = excluded.sort_order;

insert into public.questions (id, subject_id, topic_id, question_text, option_a, option_b, option_c, option_d, correct_answer, explanation, difficulty) values
  ('q-tar-01', 'tarih', 'tarih-islamiyet-oncesi', 'İslamiyet öncesi Türk devletlerinde devlet işlerinin görüşülüp karara bağlandığı danışma meclisine ne ad verilirdi?', 'Kurultay', 'Divan-ı Hümayun', 'Ayan Meclisi', 'Lonca', 'A', 'İslamiyet öncesi Türk devletlerinde siyasi, askeri ve ekonomik kararların görüşüldüğü meclise Kurultay (Toy veya Kengeş) adı verilirdi.', 'kolay'),
  ('q-tar-02', 'tarih', 'tarih-islamiyet-oncesi', 'Türk tarihinde yerleşik hayata geçen ve Maniheizm dinini benimseyerek mimari eserler bırakan ilk Türk devleti aşağıdakilerden hangisidir?', 'Asya Hun Devleti', 'I. Kök Türk Devleti', 'Uygur Devleti', 'Avar Kağanlığı', 'C', 'Uygurlar, Bögü Kağan döneminde Maniheizm dinini benimsemiş ve bunun etkisiyle yerleşik hayata geçerek tapınak, saray ve şehirler kurmuşlardır.', 'kolay'),
  ('q-tar-03', 'tarih', 'tarih-ilk-turk-islam', 'Anadolu''nun kapılarının Türklere açılmasını sağlayan ve 1071 yılında Büyük Selçuklu Devleti ile Bizans arasında gerçekleşen savaş hangisidir?', 'Dandanakan Savaşı', 'Pasinler Savaşı', 'Malazgirt Savaşı', 'Miryokefalon Savaşı', 'C', 'Sultan Alparslan komutasındaki Büyük Selçuklu ordusunun 1071''de Bizans''ı yendiği Malazgirt Savaşı, Anadolu''nun Türkleşme sürecini başlatmıştır.', 'kolay'),
  ('q-tar-04', 'tarih', 'tarih-ilk-turk-islam', 'Türk-İslam edebiyatının ilk yazılı eseri kabul edilen ve Yusuf Has Hacib tarafından kaleme alınan siyasetname türündeki eser hangisidir?', 'Divan-ı Lügati''t-Türk', 'Kutadgu Bilig', 'Atabetü''l-Hakayık', 'Divan-ı Hikmet', 'B', 'Yusuf Has Hacib tarafından Karahanlı hükümdarı Uluğ Kara Buğra Han''a sunulan Kutadgu Bilig, "mutluluk veren bilgi" anlamına gelir ve ideal devlet yönetimini anlatır.', 'orta'),
  ('q-tar-05', 'tarih', 'tarih-osmanli', 'Osmanlı Devleti''nde Balkanlarda kalıcı egemenlik sağlanmasında etkili olan ve fethedilen bölgelere Anadolu''dan Türkmen ailelerin yerleştirilmesi politikasına ne ad verilir?', 'İskân Politikası', 'İltizam Sistemi', 'Mütesellimlik', 'Müsadere Usulü', 'A', 'İskân (yerleştirme) politikasıyla fethedilen Balkan toprakları Türkleştirilmiş, üretim sürekliliği sağlanmış ve bölgenin güvenliği pekiştirilmiştir.', 'kolay'),
  ('q-tar-06', 'tarih', 'tarih-osmanli', 'Osmanlı Devleti''nin Batı''nın üstünlüğünü ilk kez resmen kabul ederek Avrupa tarzı ıslahatlara yöneldiği dönem aşağıdakilerden hangisidir?', 'Tanzimat Dönemi', 'Lale Devri', 'İstibdat Dönemi', 'Meşrutiyet Dönemi', 'B', '1718 Pasarofça Antlaşması ile başlayan Lale Devri''nde Avrupa''ya ilk geçici elçilikler gönderilmiş ve ilk Türk matbaası kurulmuştur.', 'orta'),
  ('q-tar-07', 'tarih', 'tarih-osmanli-kultur', 'Osmanlı Devleti''nde Divan-ı Hümayun''da mali işlerden sorumlu olan ve devlet bütçesini hazırlayan görevli aşağıdakilerden hangisidir?', 'Nişancı', 'Kazasker', 'Defterdar', 'Reisülküttab', 'C', 'Defterdar, Osmanlı maliyesinin en üst düzey yöneticisidir; gelir-gider hesaplarını tutar ve hazineden sorumlu olurdu.', 'kolay'),
  ('q-tar-08', 'tarih', 'tarih-osmanli-kultur', 'Osmanlı toprak sisteminde geliri doğrudan devlet hazinesine aktarılan mirî arazilere ne ad verilirdi?', 'Dirlik', 'Mukataa', 'Paşmaklık', 'Ocaklık', 'B', 'Mukataa topraklarının vergi gelirleri iltizam yoluyla toplanır ve doğrudan merkez hazinesine aktarılırdı.', 'zor'),
  ('q-tar-09', 'tarih', 'tarih-kurtulus-savasi', 'Kurtuluş Savaşı''nın amaç, gerekçe ve yönteminin ilk kez açıkça belirtildiği belge aşağıdakilerden hangisidir?', 'Havza Genelgesi', 'Amasya Genelgesi', 'Erzurum Kongresi Kararları', 'Misak-ı Millî', 'B', '22 Haziran 1919 tarihli Amasya Genelgesi, "Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır" maddesiyle mücadelenin yöntemini ortaya koymuştur.', 'kolay'),
  ('q-tar-10', 'tarih', 'tarih-kurtulus-savasi', 'TBMM Hükümeti''nin uluslararası alanda kazandığı ilk siyasi ve diplomatik başarı olan antlaşma aşağıdakilerden hangisidir?', 'Gümrü Antlaşması', 'Moskova Antlaşması', 'Ankara Antlaşması', 'Mudanya Ateşkes Antlaşması', 'A', 'Doğu Cephesi''nde Kazım Karabekir komutasındaki zafer sonrası Ermenistan ile imzalanan Gümrü Antlaşması (3 Aralık 1920), TBMM''nin ilk diplomatik başarısıdır.', 'orta'),
  ('q-tar-11', 'tarih', 'tarih-ataturk-inkilap', '1924 yılında çıkarılan Tevhid-i Tedrisat Kanunu ile aşağıdakilerden hangisi amaçlanmıştır?', 'Ölçü ve tartı birimlerinde uluslararası uyum sağlamak', 'Eğitim ve öğretimi tek çatı altında birleştirerek çağdaşlaştırmak', 'Tarım ürünlerinden alınan aşar vergisini kaldırmak', 'Deniz ticaretinde Türk vatandaşlarına öncelik tanımak', 'B', 'Tevhid-i Tedrisat Kanunu ile tüm okullar Milli Eğitim Bakanlığı''na bağlanmış, eğitimde ikilik ortadan kaldırılmıştır.', 'kolay'),
  ('q-tar-12', 'tarih', 'tarih-ataturk-inkilap', 'Aşağıdaki inkılaplardan hangisi doğrudan "Halkçılık" ilkesi doğrultusunda toplumsal ayrıcalıkları kaldırmaya yönelik olarak gerçekleştirilmiştir?', 'Soyadı Kanunu''nun kabul edilmesi', 'Kabotaj Kanunu''nun çıkarılması', 'Türk Tarih Kurumu''nun kurulması', 'Merkez Bankası''nın açılması', 'A', '1934''te kabul edilen Soyadı Kanunu ve ardından unvanların kaldırılmasıyla toplumsal eşitlik pekiştirilmiş, Halkçılık ilkesi güçlendirilmiştir.', 'orta'),
  ('q-tar-13', 'tarih', 'tarih-cagdas', 'II. Dünya Savaşı sonrasında Avrupa''nın ekonomik olarak yeniden kalkınması amacıyla ABD tarafından uygulamaya konulan yardım planı hangisidir?', 'Balfour Deklarasyonu', 'Marshall Planı', 'Molotov Planı', 'Schuman Bildirgesi', 'B', '1947''de ABD Dışişleri Bakanı George Marshall tarafından açıklanan Marshall Planı, aralarında Türkiye''nin de bulunduğu 16 Avrupa ülkesine ekonomik destek sağlamıştır.', 'orta'),
  ('q-tar-14', 'tarih', 'tarih-cagdas', 'Türkiye''nin 1952 yılında NATO''ya tam üye olmasında etkili olan uluslararası gelişme aşağıdakilerden hangisidir?', 'Kore Savaşı''na asker gönderilmesi', 'Balkan Antantı''nın imzalanması', 'Sadabat Paktı''nın kurulması', 'Montrö Boğazlar Sözleşmesi''nin kabulü', 'A', 'Türkiye''nin 1950''de BM çağrısıyla Kore Savaşı''na tugay göndermesi, Batı bloku ile savunma iş birliğini güçlendirmiş ve 1952''de NATO üyeliğinin önünü açmıştır.', 'zor'),
  ('q-cog-01', 'cografya', 'cografya-konum', 'Türkiye''nin 36°-42° Kuzey paralelleri arasında yer almasının doğrudan bir sonucu aşağıdakilerden hangisidir?', 'Kış mevsiminde dağların kuzey yamaçlarının daha sıcak olması', 'Yıl boyunca dört mevsimin belirgin olarak yaşanması', 'Ortalama yükseltinin batıdan doğuya doğru artması', 'Kıyı bölgelerde nem oranının iç kesimlerden yüksek olması', 'B', 'Orta kuşakta (36°-42° Kuzey) yer almak matematik konum sonucudur ve dört mevsimin belirgin yaşanmasını sağlar. Yükselti ve denizellik özel konum sonucudur.', 'kolay'),
  ('q-cog-02', 'cografya', 'cografya-konum', 'Türkiye''nin en doğusu (45° D) ile en batısı (26° D) arasındaki yerel saat farkı kaç dakikadır?', '60 dakika', '76 dakika', '84 dakika', '92 dakika', 'B', '45° - 26° = 19 meridyen farkı vardır. Her meridyen arası 4 dakika olduğundan 19 × 4 = 76 dakika yerel saat farkı oluşur.', 'kolay'),
  ('q-cog-03', 'cografya', 'cografya-yer-sekilleri', 'Türkiye''de karstik şekillerin (polye, dolin, obruk, traverten) en yaygın olarak görüldüğü coğrafi bölge aşağıdakilerden hangisidir?', 'Marmara Bölgesi', 'Karadeniz Bölgesi', 'Akdeniz Bölgesi', 'Güneydoğu Anadolu Bölgesi', 'C', 'Kalker (kireç taşı) gibi suda kolay çözünen kayaçların en geniş yer kapladığı Akdeniz Bölgesi (özellikle Batı ve Orta Toroslar) karstik şekiller açısından en zengin bölgedir.', 'kolay'),
  ('q-cog-04', 'cografya', 'cografya-yer-sekilleri', 'Kızılırmak Nehri''nin Karadeniz''e döküldüğü yerde oluşturduğu delta ovası aşağıdakilerden hangisidir?', 'Çarşamba Ovası', 'Bafra Ovası', 'Çukurova', 'Silifke Ovası', 'B', 'Bafra Ovası Kızılırmak tarafından, Çarşamba Ovası ise Yeşilırmak tarafından oluşturulmuş delta ovalarıdır.', 'orta'),
  ('q-cog-05', 'cografya', 'cografya-iklim', 'Türkiye''de yazları sıcak ve kurak, kışları ılık ve yağışlı geçen iklim tipinin doğal bitki örtüsü aşağıdakilerden hangisidir?', 'Bozkır', 'Maki', 'Alpin çayır', 'İğne yapraklı tayga', 'B', 'Akdeniz ikliminin karakteristik bitki örtüsü, kızılçam ormanlarının tahrip edildiği alanlarda yaygınlaşan kısa boylu ve her dem yeşil maki çalılıklarıdır.', 'kolay'),
  ('q-cog-06', 'cografya', 'cografya-iklim', 'Doğu Anadolu Bölgesi''nin Erzurum-Kars bölümünde en fazla yağışın yaz mevsiminde düşmesinin temel nedeni aşağıdakilerden hangisidir?', 'Cephesel yağışların yazın artması', 'Yükseltiye bağlı konveksiyonel (yükselim) yağışların görülmesi', 'Denizden gelen nemli rüzgârların doğrudan etkili olması', 'Föhn rüzgârlarının sık esmesi', 'B', 'Erzurum-Kars platosunda yüksekliğin etkisiyle bahar geç gelir, ısınan havanın yükselmesiyle oluşan konveksiyonel yağışlar yaz aylarına sarkar.', 'orta'),
  ('q-cog-07', 'cografya', 'cografya-nufus', 'Aşağıdaki yörelerden hangisi yer şekillerinin engebeli olması ve ulaşım güçlüğü nedeniyle seyrek nüfuslu alanlar arasında yer alır?', 'Çatalca-Kocaeli Platosu', 'Menteşe Yöresi', 'Çukurova Bölümü', 'Güney Marmara Kıyıları', 'B', 'Muğla çevresindeki Menteşe Yöresi, iklimi elverişli olmasına rağmen dağlık ve engebeli yapısı nedeniyle kıyı kesimlerine göre daha seyrek nüfusludur.', 'orta'),
  ('q-cog-08', 'cografya', 'cografya-nufus', 'Türkiye''de kırsal kesimlerde su kaynaklarının bol ve arazinin engebeli olduğu alanlarda en yaygın görülen yerleşme dokusu hangisidir?', 'Toplu yerleşme', 'Dağınık yerleşme', 'Çizgisel kent yerleşmesi', 'Dairesel yerleşme', 'B', 'Özellikle Doğu Karadeniz''de tarım arazilerinin parçalı, eğimin fazla ve su kaynaklarının yaygın olması dağınık yerleşme dokusunu ortaya çıkarmıştır.', 'kolay'),
  ('q-cog-09', 'cografya', 'cografya-tarim', 'Türkiye''de devlet kontrolünde ekimi yapılan ve su isteyen, sıtma hastalığına yol açabileceği gerekçesiyle yerleşim alanlarından uzakta yetiştirilen tarım ürünü hangisidir?', 'Pamuk', 'Çeltik (Pirinç)', 'Şeker pancarı', 'Ayçiçeği', 'B', 'Çeltik (pirinç), su içinde yetiştirildiği için sivrisinek üremesine zemin hazırlar; bu nedenle yerleşim yerlerine belirli mesafede ve devlet izniyle ekilir.', 'kolay'),
  ('q-cog-10', 'cografya', 'cografya-tarim', 'GAP (Güneydoğu Anadolu Projesi) kapsamında sulama olanaklarının artmasıyla bölgede üretiminde en belirgin artış yaşanan sanayi bitkisi hangisidir?', 'Çay', 'Fındık', 'Pamuk', 'Zeytin', 'C', 'GAP ile Şanlıurfa ve çevresinde sulu tarıma geçilmesi pamuk üretimini hızla artırmış ve Güneydoğu Anadolu''yu pamuk üretiminde ilk sıraya taşımıştır.', 'orta'),
  ('q-cog-11', 'cografya', 'cografya-hayvancilik', 'Türkiye''de büyükbaş mera hayvancılığının Erzurum-Kars çevresinde yoğunlaşmasının temel doğal nedeni nedir?', 'Yaz yağışlarına bağlı olarak gür çayırların bulunması', 'Kış sıcaklıklarının yıl boyu ılık geçmesi', 'Maki bitki örtüsünün geniş yer kaplaması', 'Pazar alanlarına çok yakın olması', 'A', 'Erzurum-Kars platosunda yaz yağışları uzun boylu ve gür çayırların oluşmasını sağlar; bu durum büyükbaş mera hayvancılığı için elverişlidir.', 'kolay'),
  ('q-cog-12', 'cografya', 'cografya-hayvancilik', 'İpek böcekçiliği faaliyetinin yaygınlaşması hangi bitkinin yetiştiriciliği ile doğrudan ilişkilidir?', 'Zeytin ağacı', 'Dut ağacı', 'Fıstık çamı', 'Kavak ağacı', 'B', 'İpek böceği tırtılları yalnızca dut yaprağı ile beslenir; bu nedenle ipek böcekçiliği dut ağaçlarının yetiştiği alanlarda gelişir.', 'kolay'),
  ('q-cog-13', 'cografya', 'cografya-madenler', 'Türkiye''nin dünya rezervlerinin yarısından fazlasına sahip olduğu ve Eskişehir (Kırka), Balıkesir (Bigadiç), Bursa (Kestelek) çevresinde çıkarılan maden hangisidir?', 'Krom', 'Bor mineralleri', 'Bakır', 'Boksit', 'B', 'Türkiye, dünya bor rezervlerinin yaklaşık %70''ine sahiptir; başlıca yataklar Güney Marmara ve İç Batı Anadolu çevresindedir.', 'kolay'),
  ('q-cog-14', 'cografya', 'cografya-madenler', 'Aşağıdaki enerji kaynaklarından hangisi yenilenebilir nitelikte olup Türkiye''de özellikle Ege Bölgesi''ndeki kırıklı (faylı) hatlar boyunca elektrik üretiminde kullanılmaktadır?', 'Linyit', 'Jeotermal enerji', 'Taş kömürü', 'Doğal gaz', 'B', 'Batı Anadolu''daki kırıklı fay yapısı sıcak su kaynaklarını zenginleştirir; Denizli (Sarayköy) ve Aydın (Germencik) çevresi jeotermal santrallerin merkezidir.', 'orta'),
  ('q-cog-15', 'cografya', 'cografya-sanayi-ulasim', 'Karabük ve Ereğli''de demir-çelik fabrikalarının kurulmasında belirleyici olan temel faktör aşağıdakilerden hangisidir?', 'Demir madeninin bölgede çıkarılması', 'Enerji kaynağı olan taş kömürü yataklarına yakınlık', 'Geniş tarım arazilerinin bulunması', 'Hava yolu ulaşımının gelişmiş olması', 'B', 'Demir cevherini eritmek için yüksek kalorili taş kömürü gerekir. Batı Karadeniz''deki taş kömürü havzası, Karabük ve Ereğli demir-çelik tesislerinin kuruluş yerini belirlemiştir.', 'orta'),
  ('q-cog-16', 'cografya', 'cografya-sanayi-ulasim', 'Türkiye''de iç ve dış ticarette yük taşımacılığında birim maliyeti en düşük olan ulaşım türü aşağıdakilerden hangisidir?', 'Kara yolu', 'Hava yolu', 'Deniz yolu', 'Boru hattı', 'C', 'Deniz yolu, tek seferde çok büyük hacimde yük taşıyabildiği ve yol yapım maliyeti gerektirmediği için uluslararası ticarette en ekonomik ulaşım türüdür.', 'kolay'),
  ('q-vat-01', 'vatandaslik', 'vatandaslik-hukuk-temel', 'Bir ülkede belirli bir dönemde yürürlükte bulunan yazılı ve yazısız hukuk kurallarının tamamına ne ad verilir?', 'Mevzu hukuk', 'Pozitif (müspet) hukuk', 'Tabii (doğal) hukuk', 'Tarihi hukuk', 'B', 'Pozitif hukuk, yürürlükteki hem yazılı hem de yazısız (örf ve âdet) kuralları kapsar. Mevzu hukuk ise yalnızca yetkili makamlarca konulmuş yazılı kuralları ifade eder.', 'orta'),
  ('q-vat-02', 'vatandaslik', 'vatandaslik-hukuk-temel', 'Kişinin fiil ehliyetine tam olarak sahip olabilmesi için aranan şartlar aşağıdakilerden hangisinde birlikte verilmiştir?', 'Ayırt etme gücü, ergin olmak, kısıtlı olmamak', 'Sağ doğmak, ergin olmak, vatandaş olmak', 'Ayırt etme gücü, evli olmak, kısıtlı olmamak', 'Ergin olmak, okuryazar olmak, borçsuz olmak', 'A', 'Türk Medeni Kanunu''na göre tam fiil ehliyeti için üç şart gerekir: ayırt etme gücüne (temyiz kudretine) sahip olmak, ergin (reşit) olmak ve kısıtlı olmamak.', 'kolay'),
  ('q-vat-03', 'vatandaslik', 'vatandaslik-anayasa', '1982 Anayasası''nın ilk üç maddesiyle ilgili olarak aşağıdakilerden hangisi doğrudur?', 'Nitelikli çoğunlukla değiştirilebilir', 'Değiştirilemez ve değiştirilmesi teklif dahi edilemez', 'Halkoylaması ile değiştirilebilir', 'Olağanüstü hâl dönemlerinde askıya alınabilir', 'B', '1982 Anayasası''nın 4. maddesi uyarınca, Anayasa''nın 1., 2. ve 3. maddelerindeki hükümler değiştirilemez ve değiştirilmesi teklif edilemez.', 'kolay'),
  ('q-vat-04', 'vatandaslik', 'vatandaslik-anayasa', 'Türk anayasa tarihinde kuvvetler ayrılığı ilkesini açıkça benimseyen ve Anayasa Mahkemesi''ni ilk kez kuran anayasa hangisidir?', '1921 Teşkilat-ı Esasiye Kanunu', '1924 Anayasası', '1961 Anayasası', '1876 Kanun-i Esasi', 'C', '1961 Anayasası, yasama-yürütme-yargı ayrımını açıkça düzenlemiş, çift meclisli yapıya geçmiş ve kanunların anayasaya uygunluğunu denetlemek üzere Anayasa Mahkemesi''ni kurmuştur.', 'orta'),
  ('q-vat-05', 'vatandaslik', 'vatandaslik-temel-haklar', '1982 Anayasası''na göre aşağıdakilerden hangisi "Sosyal ve Ekonomik Haklar ve Ödevler" bölümünde yer alır?', 'Konut dokunulmazlığı', 'Seçme ve seçilme hakkı', 'Eğitim ve öğrenim hakkı', 'Dilekçe hakkı', 'C', 'Eğitim ve öğrenim hakkı sosyal ve ekonomik haklar arasında yer alır. Konut dokunulmazlığı kişi hakkı; seçme-seçilme ve dilekçe hakkı ise siyasi haklardır.', 'kolay'),
  ('q-vat-06', 'vatandaslik', 'vatandaslik-temel-haklar', '1982 Anayasası''na göre temel hak ve hürriyetler, özlerine dokunulmaksızın yalnızca Anayasa''nın ilgili maddelerinde belirtilen sebeplere bağlı olarak ne ile sınırlanabilir?', 'Yönetmelik ile', 'Kanun ile', 'Genelge ile', 'Belediye meclisi kararı ile', 'B', 'Anayasa''nın 13. maddesine göre temel hak ve hürriyetler ancak kanunla ve ölçülülük ilkesine aykırı olmayacak şekilde sınırlanabilir.', 'orta'),
  ('q-vat-07', 'vatandaslik', 'vatandaslik-yasama', '1982 Anayasası''na (2017 değişikliği sonrası) göre Türkiye Büyük Millet Meclisi kaç milletvekilinden oluşur ve genel seçimler kaç yılda bir yapılır?', '550 milletvekili – 4 yıl', '600 milletvekili – 5 yıl', '600 milletvekili – 4 yıl', '550 milletvekili – 5 yıl', 'B', '2017 Anayasa değişikliği ile TBMM üye tam sayısı 600''e çıkarılmış, TBMM ve Cumhurbaşkanlığı seçimlerinin 5 yılda bir aynı gün yapılması esası getirilmiştir.', 'kolay'),
  ('q-vat-08', 'vatandaslik', 'vatandaslik-yasama', 'TBMM''nin bir kanun teklifini görüşebilmesi için gereken toplantı yeter sayısı aşağıdakilerden hangisidir?', 'Üye tam sayısının en az üçte biri (200 milletvekili)', 'Üye tam sayısının salt çoğunluğu (301 milletvekili)', 'Üye tam sayısının beşte üçü (360 milletvekili)', 'En az 151 milletvekili', 'A', 'Anayasa''nın 96. maddesine göre TBMM, yapacağı seçimler dâhil bütün işlerinde üye tam sayısının en az üçte biri (200 milletvekili) ile toplanır.', 'zor'),
  ('q-vat-09', 'vatandaslik', 'vatandaslik-yurutme', '1982 Anayasası''na göre bir kişi en fazla kaç kez Cumhurbaşkanı seçilebilir (TBMM''nin ikinci dönemde seçimleri yenilemesi istisnası hariç)?', 'Bir kez', 'İki kez', 'Üç kez', 'Sınır yoktur', 'B', 'Anayasa''nın 101. maddesi uyarınca Cumhurbaşkanının görev süresi 5 yıldır ve bir kimse en fazla iki defa Cumhurbaşkanı seçilebilir.', 'kolay'),
  ('q-vat-10', 'vatandaslik', 'vatandaslik-yurutme', '1982 Anayasası''na göre olağan dönem Cumhurbaşkanlığı kararnamesi ile aşağıdakilerden hangisi düzenlenemez?', 'Bakanlıkların kurulması ve görevleri', 'Kişi hakları ve ödevleri ile siyasi haklar', 'Üst kademe kamu yöneticilerinin atanma usulleri', 'Devlet Denetleme Kurulu''nun işleyişi', 'B', 'Anayasa''nın 104. maddesine göre temel haklar, kişi hakları ve ödevleri ile siyasi haklar ve ödevler olağan dönem Cumhurbaşkanlığı kararnamesiyle düzenlenemez.', 'zor'),
  ('q-vat-11', 'vatandaslik', 'vatandaslik-yargi', 'İdari mahkemelerce verilen ve kanunun başka bir idari yargı merciine bırakmadığı karar ve hükümlerin son inceleme mercii olan yüksek mahkeme hangisidir?', 'Yargıtay', 'Danıştay', 'Sayıştay', 'Uyuşmazlık Mahkemesi', 'B', 'Danıştay, idari yargının en üst temyiz merciidir. Yargıtay adli yargının son inceleme mercii; Sayıştay ise yüksek mahkeme değil, mali denetim organıdır.', 'kolay'),
  ('q-vat-12', 'vatandaslik', 'vatandaslik-yargi', 'Anayasa Mahkemesi toplam kaç üyeden oluşur?', '11', '13', '15', '17', 'C', '2017 Anayasa değişikliği sonrasında Anayasa Mahkemesi 15 üyeden oluşur (3 üye TBMM, 12 üye Cumhurbaşkanı tarafından seçilir).', 'orta'),
  ('q-vat-13', 'vatandaslik', 'vatandaslik-idare', 'Aşağıdakilerden hangisi Türkiye''de "yerinden yönetim" kuruluşları arasında yer alan mahalli idarelerden (yerel yönetimlerden) biri değildir?', 'İl Özel İdaresi', 'Belediye', 'Köy', 'Valilik', 'D', 'Mahalli idareler (yerel yönetimler) İl Özel İdaresi, Belediye ve Köy''dür. Valilik ise merkezi idarenin taşra teşkilatı içinde yer alır.', 'kolay'),
  ('q-vat-14', 'vatandaslik', 'vatandaslik-idare', 'Merkezi idarenin, yerel yönetimler ve hizmet yerinden yönetim kuruluşları üzerinde kamu yararını sağlamak amacıyla uyguladığı hukuki denetim yetkisine ne ad verilir?', 'Hiyerarşi yetkisi', 'İdari vesayet', 'Yetki genişliği', 'Görev bölümü', 'B', 'Hiyerarşi aynı tüzel kişilik içinde ast-üst arasında uygulanır. Farklı kamu tüzel kişileri (merkezi idare ile yerel yönetimler) arasındaki denetim ise idari vesayettir.', 'orta'),
  ('q-tar-15', 'tarih', 'tarih-islamiyet-oncesi', 'İslamiyet öncesi Türk devletlerinde hükümdarlık yetkisinin Tanrı tarafından verildiğine inanılmasına ne ad verilirdi?', 'Kut anlayışı', 'Töre hukuku', 'İkili teşkilat', 'Ülüş sistemi', 'A', 'Kut anlayışı, siyasi iktidarın Tanrı tarafından hükümdara ve hanedan üyelerine verildiği inancıdır; bu durum taht kavgalarına da zemin hazırlamıştır.', 'kolay'),
  ('q-tar-16', 'tarih', 'tarih-islamiyet-oncesi', 'Türk tarihinin bilinen ilk yazılı belgeleri olan Orhun (Göktürk) Kitabeleri aşağıdaki hükümdar ve devlet adamlarından hangileri adına dikilmiştir?', 'Mete Han – Teoman – Atilla', 'Bilge Kağan – Kül Tigin – Vezir Tonyukuk', 'Bumin Kağan – İstemi Yabgu – Mukan Kağan', 'Kutluk Bilge Kül Kağan – Bögü Kağan – Moyen Çor', 'B', 'II. Kök Türk Devleti döneminde dikilen Orhun Kitabeleri; Vezir Tonyukuk, Kül Tigin ve Bilge Kağan adına oluşturulmuştur.', 'orta'),
  ('q-tar-17', 'tarih', 'tarih-islamiyet-oncesi', 'İslamiyet öncesi Türk devletlerinde:
I. Boylar federasyonu şeklinde örgütlenme
II. Ülkenin hanedanın ortak malı sayılması
III. İkili teşkilat uygulaması
durumlarından hangilerinin devletlerin kısa ömürlü olmasında etkili olduğu söylenebilir?', 'Yalnız I', 'I ve II', 'II ve III', 'I, II ve III', 'D', 'Boyların yarı bağımsız yapısı, veraset belirsizliği (ülkenin ortak malı sayılması) ve doğu-batı ikili teşkilatı merkezi otoriteyi zayıflatarak devletlerin kısa sürede parçalanmasına yol açmıştır.', 'zor'),
  ('q-tar-18', 'tarih', 'tarih-ilk-turk-islam', '751 yılında Araplar ile Çinliler arasında gerçekleşen ve Karluk Türklerinin Abbasileri desteklemesiyle Türklerin İslamiyet''e geçiş sürecini hızlandıran savaş hangisidir?', 'Talas Savaşı', 'Katvan Savaşı', 'Yassıçemen Savaşı', 'Kösedağ Savaşı', 'A', '751 Talas Savaşı sonrasında Türk-Arap ilişkileri iyileşmiş, Türk boyları kitleler hâlinde İslamiyet''i benimsemeye başlamıştır.', 'kolay'),
  ('q-tar-19', 'tarih', 'tarih-ilk-turk-islam', 'Büyük Selçuklu Devleti''nde vezir Nizamülmülk tarafından devlet adamı yetiştirmek ve zararlı akımlara karşı ilmi mücadele yürütmek amacıyla kurulan eğitim kurumları hangisidir?', 'Enderun Mektebi', 'Nizamiye Medreseleri', 'Sahn-ı Seman Medreseleri', 'Darülfünun', 'B', 'İlk kez Bağdat''ta açılan Nizamiye Medreseleri, düzenli burslu eğitim sistemiyle İslam dünyasında üniversite modelinin öncüsü olmuştur.', 'orta'),
  ('q-tar-20', 'tarih', 'tarih-ilk-turk-islam', 'Anadolu Selçuklu Devleti''nin 1176 yılında Bizans''ı yenerek Anadolu''nun kesin olarak Türk yurdu hâline gelmesini sağladığı savaş aşağıdakilerden hangisidir?', 'Pasinler Savaşı', 'Malazgirt Savaşı', 'Miryokefalon Savaşı', 'Kösedağ Savaşı', 'C', 'II. Kılıç Arslan döneminde kazanılan Miryokefalon Savaşı ile Bizans''ın Türkleri Anadolu''dan atma ümidi tamamen sona ermiştir.', 'orta'),
  ('q-tar-21', 'tarih', 'tarih-osmanli', 'Osmanlı Devleti''nin Rumeli''ye geçişinde ilk askeri üs olarak kullandığı ve Orhan Bey döneminde Bizans''tan alınan kale aşağıdakilerden hangisidir?', 'Çimpe Kalesi', 'Kilitbahir Kalesi', 'Rumeli Hisarı', 'Belgrad Kalesi', 'A', '1353 yılında Bizans''a yapılan askeri yardım karşılığında alınan Çimpe Kalesi, Osmanlı''nın Rumeli''deki ilk toprağı ve fetih üssü olmuştur.', 'kolay'),
  ('q-tar-22', 'tarih', 'tarih-osmanli', '1699 Karlofça Antlaşması''nın Osmanlı tarihi açısından en önemli sonucu aşağıdakilerden hangisidir?', 'Osmanlı Devleti''nin Batı''da ilk kez büyük çapta toprak kaybetmesi', 'Karadeniz''in Türk gölü hâline gelmesi', 'Kırım''ın bağımsızlığını kazanması', 'Kapitülasyonların sürekli hâle getirilmesi', 'A', 'Karlofça Antlaşması ile Osmanlı Devleti Avrupa''da ilk kez geniş toprak kaybına uğramış ve Gerileme Dönemi''ne girmiştir.', 'orta'),
  ('q-tar-23', 'tarih', 'tarih-osmanli', '1839 yılında ilan edilen Tanzimat Fermanı ile ilgili olarak aşağıdakilerden hangisi söylenemez?', 'Kanun üstünlüğü ilkesi ilk kez resmen kabul edilmiştir', 'Müslüman ve gayrimüslim tüm tebaa kanun önünde eşit sayılmıştır', 'Müsadere usulü kaldırılarak özel mülkiyet güvence altına alınmıştır', 'Padişahın yasama yetkisi tamamen Mebusan Meclisi''ne devredilmiştir', 'D', 'Mebusan Meclisi 1876''da I. Meşrutiyet ile açılmıştır. Tanzimat Fermanı anayasal meclis değil, hukuk devleti yönünde bir ıslahat fermanıdır.', 'zor'),
  ('q-tar-24', 'tarih', 'tarih-osmanli-kultur', 'Osmanlı Devleti''nde esnaf ve zanaatkârların üretim kalitesini, fiyatlarını (narh) ve mesleki eğitimini denetleyen teşkilat aşağıdakilerden hangisidir?', 'Lonca Teşkilatı', 'Tımar Sistemi', 'Devşirme Sistemi', 'Millet Sistemi', 'A', 'Ahilik geleneğinin devamı olan Lonca Teşkilatı, şehir esnafının dayanışmasını, çırak-kalfa-usta eğitimini ve kalite kontrolünü sağlardı.', 'kolay'),
  ('q-tar-25', 'tarih', 'tarih-osmanli-kultur', 'Osmanlı Devleti''nde Divan-ı Hümayun''da alınan kararların kaydedildiği defterlere ne ad verilirdi?', 'Tahrir Defteri', 'Mühimme Defteri', 'Tereke Defteri', 'Cizye Defteri', 'B', 'Divan-ı Hümayun''da görüşülen önemli siyasi, idari ve askeri kararlar Mühimme Defterlerine kaydedilirdi.', 'orta'),
  ('q-tar-26', 'tarih', 'tarih-osmanli-kultur', 'Osmanlı Devleti''nde:
I. Kadı
II. Müderris
III. Kazasker
görevlilerinden hangileri yönetici sınıflardan "İlmiye" sınıfı içerisinde yer alır?', 'Yalnız I', 'I ve II', 'II ve III', 'I, II ve III', 'D', 'İlmiye sınıfı din, eğitim ve hukuk işlerinden sorumludur. Şeyhülislam, kazasker, kadı ve müderrislerin tamamı İlmiye sınıfındandır.', 'orta'),
  ('q-tar-27', 'tarih', 'tarih-kurtulus-savasi', '"Milli sınırlar içinde vatan bir bütündür, bölünemez" ilkesi ilk kez aşağıdaki kongre veya belgelerden hangisinde kabul edilmiştir?', 'Erzurum Kongresi', 'Balıkesir Kongresi', 'Alaşehir Kongresi', 'Pozantı Kongresi', 'A', 'Toplanış bakımından bölgesel ancak aldığı kararlar bakımından ulusal olan Erzurum Kongresi''nde milli sınırlardan ilk kez söz edilmiştir.', 'kolay'),
  ('q-tar-28', 'tarih', 'tarih-kurtulus-savasi', 'Kurtuluş Savaşı''nda düzenli ordunun Batı Cephesi''nde Yunan kuvvetlerine karşı kazandığı ilk askeri zafer aşağıdakilerden hangisidir?', 'I. İnönü Savaşı', 'II. İnönü Savaşı', 'Sakarya Meydan Muharebesi', 'Büyük Taarruz', 'A', 'Ocak 1921''de kazanılan I. İnönü Savaşı, TBMM''nin kurduğu düzenli ordunun Batı Cephesi''ndeki ilk zaferidir ve ardından 1921 Anayasası ile İstiklal Marşı kabul edilmiştir.', 'kolay'),
  ('q-tar-29', 'tarih', 'tarih-kurtulus-savasi', 'Sakarya Meydan Muharebesi''nin kazanılmasının ardından Fransa ile imzalanarak Güney Cephesi''ndeki silahlı mücadeleyi sona erdiren antlaşma hangisidir?', 'Kars Antlaşması', '1921 Ankara Antlaşması', 'Moskova Antlaşması', 'Lozan Barış Antlaşması', 'B', '20 Ekim 1921''de Fransa ile imzalanan Ankara Antlaşması ile Güney Cephesi kapanmış, Fransa TBMM Hükümeti''ni tanıyan ilk İtilaf devleti olmuştur.', 'orta'),
  ('q-tar-30', 'tarih', 'tarih-ataturk-inkilap', '1926 yılında kabul edilen Türk Medeni Kanunu ile Türk kadınına aşağıdaki haklardan hangisi tanınmamıştır?', 'Mirasta eşit pay alma hakkı', 'Resmi nikâh ve boşanma hakkı', 'İstediği mesleği seçme hakkı', 'Milletvekili seçme ve seçilme hakkı', 'D', 'Türk Medeni Kanunu sosyal ve ekonomik eşitlik sağlamıştır. Siyasi haklar (belediye, muhtarlık ve milletvekili seçme-seçilme) 1930, 1933 ve 1934 yıllarında ayrı düzenlemelerle verilmiştir.', 'orta'),
  ('q-tar-31', 'tarih', 'tarih-ataturk-inkilap', '1926 yılında çıkarılan Kabotaj Kanunu ile Türkiye karasularında yolcu ve yük taşıma hakkının yalnızca Türk vatandaşlarına verilmesi en çok hangi Atatürk ilkesiyle ilişkilidir?', 'Milliyetçilik', 'Laiklik', 'Cumhuriyetçilik', 'İnkılapçılık', 'A', 'Kabotaj Kanunu, denizlerde ekonomik bağımsızlığı ve milli egemenliği pekiştirdiği için doğrudan Milliyetçilik ilkesi kapsamındadır.', 'kolay'),
  ('q-tar-32', 'tarih', 'tarih-ataturk-inkilap', 'Atatürk''ün "Devletçilik" ilkesinin 1930''lu yıllarda ekonomik model olarak benimsenmesinde aşağıdakilerden hangisi temel etken olmuştur?', '1929 Dünya Ekonomik Bunalımı ve özel sektörün sermaye yetersizliği', 'Lozan Antlaşması''nda devletçiliğin zorunlu tutulması', 'Özel mülkiyetin tamamen kaldırılmak istenmesi', 'Tarımsal üretimin tamamen durması', 'A', 'Teşvik-i Sanayi Kanunu''nun sermaye yetersizliği ve 1929 ekonomik krizi nedeniyle beklenen sonucu vermemesi üzerine devlet, büyük sanayi yatırımlarına öncülük etmiştir.', 'zor'),
  ('q-tar-33', 'tarih', 'tarih-cagdas', 'Soğuk Savaş döneminde ABD öncülüğündeki NATO ittifakına karşı SSCB liderliğinde 1955 yılında kurulan askeri pakt hangisidir?', 'Varşova Paktı', 'Bağdat Paktı', 'Balkan Paktı', 'CENTO', 'A', 'Batı Almanya''nın NATO''ya katılması üzerine SSCB ve Doğu Bloku ülkeleri 1955''te Varşova Paktı''nı kurmuştur.', 'kolay'),
  ('q-tar-34', 'tarih', 'tarih-cagdas', '1974 yılında Kıbrıs''taki Türk toplumunun güvenliğini sağlamak ve anayasal düzeni korumak amacıyla Türkiye tarafından gerçekleştirilen harekâtın adı nedir?', 'Kıbrıs Barış Harekâtı', 'Hatay Harekâtı', 'Ege Savunma Harekâtı', 'Trakya Barış Harekâtı', 'A', '1960 Garanti Antlaşması''ndan doğan haklarını kullanan Türkiye, 20 Temmuz 1974''te Kıbrıs Barış Harekâtı''nı düzenlemiştir.', 'kolay'),
  ('q-tar-35', 'tarih', 'tarih-cagdas', '1980''li yılların sonunda SSCB''de Mihail Gorbaçov tarafından başlatılan "açıklık" ve "yeniden yapılanma" politikaları sırasıyla hangi kavramlarla ifade edilir?', 'Detant – Yumuşama', 'Glasnost – Perestroyka', 'Cominform – Comecon', 'Breznev – Truman', 'B', 'Gorbaçov''un Glasnost (açıklık) ve Perestroyka (yeniden yapılanma) reformları, 1991''de SSCB''nin dağılma sürecini hızlandırmıştır.', 'orta'),
  ('q-cog-17', 'cografya', 'cografya-konum', 'Türkiye''de yıl boyunca güneş ışınlarının hiçbir zaman dik açıyla (90°) gelmemesinin temel nedeni nedir?', 'Dönenceler dışında (Yengeç Dönencesi''nin kuzeyinde) yer alması', 'Üç tarafının denizlerle çevrili olması', 'Ortalama yükseltisinin 1132 metre olması', 'Doğu Yarım Küre''de bulunması', 'A', 'Güneş ışınları yalnızca 23°27'' Kuzey ve Güney dönenceleri arasına dik gelir. Türkiye 36°-42° Kuzey paralellerinde yer aldığı için dik açı almaz.', 'kolay'),
  ('q-cog-18', 'cografya', 'cografya-konum', 'Türkiye''de 21 Haziran tarihinde aşağıdaki illerden hangisinde gündüz süresi diğerlerine göre daha uzundur?', 'Hatay', 'Antalya', 'Konya', 'Sinop', 'D', '21 Haziran''da Kuzey Yarım Küre''de kuzeye gidildikçe gündüz süresi uzar. Verilen iller arasında en kuzeyde yer alan Sinop en uzun gündüzü yaşar.', 'kolay'),
  ('q-cog-19', 'cografya', 'cografya-konum', 'Aşağıdakilerden hangisi Türkiye''nin özel (göreceli) konumunun sonuçlarından biridir?', 'Güneyden esen rüzgârların sıcaklığı artırması', 'Kuzeye gidildikçe gece-gündüz süre farkının artması', 'Aynı anda farklı mevsim özelliklerinin yaşanabilmesi', 'Gölge yönünün öğle vakti daima kuzeyi göstermesi', 'C', 'Aynı anda kıyıda denize girilirken yüksek dağlarda kar bulunması yer şekilleri ve yükseltiye (özel konum) bağlıdır. Diğer seçenekler matematik konum sonucudur.', 'orta'),
  ('q-cog-20', 'cografya', 'cografya-yer-sekilleri', 'Aşağıdaki dağlardan hangisi kırılma (horst-graben) hareketleri sonucunda oluşmuş Ege Bölgesi dağlarından biridir?', 'Kaçkar Dağları', 'Bozdağlar', 'Erciyes Dağı', 'Toros Dağları', 'B', 'Ege Bölgesi''ndeki Kaz, Madra, Yunt, Bozdağlar, Aydın ve Menteşe dağları kırıklı (horst) yapılıdır. Erciyes volkanik; Kaçkar ve Toroslar kıvrım dağlarıdır.', 'orta'),
  ('q-cog-21', 'cografya', 'cografya-yer-sekilleri', 'Türkiye''nin yüz ölçümü bakımından en büyük gölü olan Van Gölü, oluşum bakımından hangi göl grubunda yer alır?', 'Tektonik – Volkanik set (karma yapılı) göl', 'Buzul (sirk) gölü', 'Kıyı set (lagün) gölü', 'Karstik göl', 'A', 'Van Gölü, tektonik bir çukurun önünün Nemrut Volkanı''ndan çıkan lavlarla kapanması sonucu oluşmuş volkanik set (karma yapılı) gölüdür.', 'orta'),
  ('q-cog-22', 'cografya', 'cografya-yer-sekilleri', 'Akdeniz ve Karadeniz kıyılarında dağların kıyıya paralel uzanmasının sonuçları arasında aşağıdakilerden hangisi yer almaz?', 'Kıyı ile iç kesimler arasında ulaşımın geçitlerle sağlanması', 'Kıta sahanlığının genel olarak dar olması', 'Denizel iklimin iç kesimlere kolayca sokulabilmesi', 'Falez (yalıyar) oluşumunun yaygın olması', 'C', 'Dağların kıyıya paralel uzanması nemli deniz havasının iç kesimlere girmesini engeller. Denizel etkinin iç kesimlere sokulması dağların kıyıya dik uzandığı Ege''de görülür.', 'kolay'),
  ('q-cog-23', 'cografya', 'cografya-iklim', 'Türkiye''de yıllık yağış miktarının en fazla olduğu ve her mevsim düzenli yağış alan bölüm aşağıdakilerden hangisidir?', 'Doğu Karadeniz Bölümü', 'Orta Kızılırmak Bölümü', 'Konya Bölümü', 'Orta Fırat Bölümü', 'A', 'Doğu Karadeniz''de yüksek dağların kıyıya paralel uzanması ve denizden gelen nemli hava kütlelerinin yamaç boyunca yükselmesi (orografik yağış) Türkiye''nin en yüksek yağışını oluşturur.', 'kolay'),
  ('q-cog-24', 'cografya', 'cografya-iklim', 'Kış aylarında Sibirya üzerinden gelerek Türkiye''de özellikle Doğu Anadolu ve İç Anadolu''da çok sert ayaz ve don olaylarına neden olan basınç merkezi hangisidir?', 'Basra Alçak Basıncı', 'Asor Yüksek Basıncı', 'Sibirya Termik Yüksek Basıncı', 'İzlanda Dinamik Alçak Basıncı', 'C', 'Kuzeydoğudan etkili olan Sibirya Termik Yüksek Basıncı, kışın sıcaklıkların sıfırın çok altına düşmesine yol açar.', 'orta'),
  ('q-cog-25', 'cografya', 'cografya-iklim', 'Türkiye''nin bitki çeşitliliği (endemik tür zenginliği) bakımından Avrupa kıtasının tamamına yakın tür barındırmasında:
I. Yer şekillerinin kısa mesafede değişmesi
II. Farklı iklim tiplerinin görülmesi
III. Jeolojik dönemlerde buzul çağından sığınak alanı olarak etkilenmesi
faktörlerinden hangileri etkilidir?', 'Yalnız I', 'I ve II', 'II ve III', 'I, II ve III', 'D', 'Yükselti farklılıkları, mikro iklim alanları ve buzul çağlarında birçok türün Anadolu''da barınabilmesi Türkiye''nin yüksek endemik bitki zenginliğini açıklamaktadır.', 'zor'),
  ('q-cog-26', 'cografya', 'cografya-nufus', 'Türkiye''de 1950''li yıllardan sonra kırdan kente göçün hızlanmasında aşağıdakilerden hangisi en önemli etkenlerden biri olmuştur?', 'Tarımda makineleşmenin yaygınlaşmasıyla kırsalda iş gücü fazlası oluşması', 'Kentsel alanlarda sanayi tesislerinin kapatılması', 'Kırsal kesimde doğum oranlarının sıfıra inmesi', 'Devletin köylerde tarımı yasaklaması', 'A', '1950 sonrası traktör ve tarım makinelerinin artması, miras yoluyla tarlaların bölünmesi ve kentlerde sanayinin iş imkânı sunması kırdan kente göçü hızlandırmıştır.', 'kolay'),
  ('q-cog-27', 'cografya', 'cografya-nufus', 'Türkiye''de aritmetik nüfus yoğunluğunun en yüksek olduğu coğrafi bölge aşağıdakilerden hangisidir?', 'Ege Bölgesi', 'Marmara Bölgesi', 'Akdeniz Bölgesi', 'İç Anadolu Bölgesi', 'B', 'Marmara Bölgesi, yüz ölçümü görece küçük olmasına karşın İstanbul, Bursa ve Kocaeli gibi yoğun nüfuslu illeri barındırdığı için en yüksek aritmetik nüfus yoğunluğuna sahiptir.', 'kolay'),
  ('q-cog-28', 'cografya', 'cografya-nufus', 'Aşağıdaki köy altı yerleşmelerinden hangisi genellikle yaz mevsiminde hayvan otlatmak ve serinlemek amacıyla yüksek kesimlerde kurulan geçici yerleşmelerdendir?', 'Yayla', 'Çiftlik', 'Divan', 'Mahalle', 'A', 'Yayla, oba, kom, ağıl ve dam geçici köy altı yerleşmeleridir. Çiftlik, divan, mezra ve mahalle ise genellikle sürekli yerleşmelerdir.', 'orta'),
  ('q-cog-29', 'cografya', 'cografya-tarim', 'Türkiye''de nadas (toprağı bir yıl boş bırakma) uygulamasının en yaygın olduğu ve sulamanın gelişmesiyle bu uygulamanın azaldığı bölge aşağıdakilerden hangisidir?', 'Karadeniz Bölgesi', 'İç Anadolu Bölgesi', 'Marmara Bölgesi', 'Ege Kıyı Şeridi', 'B', 'Yağışın yetersiz ve sulamanın kısıtlı olduğu yarı kurak İç Anadolu''da toprağın nem ve mineral biriktirmesi için nadas yaygındır; KOP gibi sulama projeleriyle nadas yerine nöbetleşe ekim artmaktadır.', 'kolay'),
  ('q-cog-30', 'cografya', 'cografya-tarim', 'Kış ılıklığı isteyen ve don olayına karşı son derece hassas olduğu için Türkiye''de yalnızca Akdeniz ve Ege kıyı kuşağı ile Doğu Karadeniz''in mikro klima alanlarında yetişebilen ürün hangisidir?', 'Buğday', 'Turunçgiller', 'Arpa', 'Şeker pancarı', 'B', 'Portakal, mandalina ve limon gibi turunçgiller kış sıcaklığının 0°C''nin altına düşmediği kıyı bölgelerde (başta Akdeniz) yetiştirilir.', 'kolay'),
  ('q-cog-31', 'cografya', 'cografya-tarim', 'Türkiye''de çay tarımının neredeyse tamamının Doğu Karadeniz kıyılarında (özellikle Rize ve çevresinde) toplanmasının temel nedeni nedir?', 'Bol yağış, yüksek nem ve yıkanmış asitli toprak istemesi', 'Yaz kuraklığına yüksek dayanıklılık göstermesi', 'Kireçli ve tuzlu topraklarda daha iyi gelişmesi', 'Yalnızca yüksek platolarda yetişebilmesi', 'A', 'Çay bitkisi her mevsim yağışlı, nemli iklimi ve kireçten arınmış asitli toprakları sever; bu koşullar Türkiye''de Doğu Karadeniz kıyısında bulunur.', 'orta'),
  ('q-cog-32', 'cografya', 'cografya-hayvancilik', 'Türkiye''de bozkır bitki örtüsünün geniş yer kapladığı İç Anadolu ve Doğu Anadolu bölgelerinde en yaygın yetiştirilen hayvancılık türü hangisidir?', 'Koyun (küçükbaş hayvancılık)', 'Manda yetiştiriciliği', 'İpek böcekçiliği', 'Kültür balıkçılığı', 'A', 'Kısa boylu bozkır otları ve düzlük araziler koyun yetiştiriciliği için en elverişli doğal ortamı oluşturur.', 'kolay'),
  ('q-cog-33', 'cografya', 'cografya-hayvancilik', 'Türkiye''de hayvancılıkta et ve süt verimini artırmak için aşağıdakilerden hangisinin yapılması en etkili yöntemlerdendir?', 'Mera alanlarını daraltıp erken kesimi artırmak', 'Hayvan soylarını ıslah etmek ve besi/ahır hayvancılığını yaygınlaştırmak', 'Hayvancılığı yalnızca doğal iklim koşullarına bırakmak', 'Yem bitkileri ekimini azaltmak', 'B', 'Yerli ırkların ıslah edilmesi, kaliteli yem üretimi ve iklimden bağımsız modern besi/ahır hayvancılığı verimi doğrudan artırır.', 'orta'),
  ('q-cog-34', 'cografya', 'cografya-hayvancilik', 'Türkiye''de deniz balıkçılığında toplam avlanmanın en büyük payına sahip olan denizimiz aşağıdakilerden hangisidir?', 'Akdeniz', 'Ege Denizi', 'Karadeniz', 'Marmara Denizi', 'C', 'Karadeniz''in serin, oksijen ve plankton bakımından zengin üst suları balık miktarını (özellikle hamsi) artırır; Türkiye deniz balığı üretiminin büyük kısmı buradan sağlanır.', 'kolay'),
  ('q-cog-35', 'cografya', 'cografya-madenler', 'Türkiye''de taş kömürü yataklarının neredeyse tamamının Zonguldak ve Bartın çevresinde bulunması bu arazinin hangi jeolojik zamanda oluştuğunu gösterir?', 'I. Jeolojik Zaman (Paleozoik)', 'II. Jeolojik Zaman (Mezozoik)', 'III. Jeolojik Zaman (Tersiyer)', 'IV. Jeolojik Zaman (Kuvaterner)', 'A', 'Taş kömürü I. Jeolojik Zaman (Paleozoik) arazilerinde oluşmuştur. Linyit, petrol ve bor ise ağırlıklı olarak III. Jeolojik Zaman (Tersiyer) oluşumludur.', 'orta'),
  ('q-cog-36', 'cografya', 'cografya-madenler', 'Aşağıdaki madenlerden hangisi Elazığ (Guleman) ve Muğla (Fethiye-Köyceğiz) çevresinde çıkarılır ve paslanmaz çelik üretiminde sertleştirici olarak kullanılır?', 'Krom', 'Boksit', 'Mermer', 'Cıva', 'A', 'Krom, Türkiye''nin önemli ihraç madenlerindendir; Elazığ (Guleman) ve Muğla çevresi başlıca üretim sahalarıdır ve ferrokrom tesislerinde işlenir.', 'orta'),
  ('q-cog-37', 'cografya', 'cografya-madenler', 'Türkiye''de hidroelektrik enerji potansiyelinin Doğu Anadolu Bölgesi''nde en yüksek, Marmara Bölgesi''nde en düşük olmasının temel nedeni nedir?', 'Akarsuların yatak eğimi ve akış hızı farkı', 'Nüfus yoğunluğu farkı', 'Denize kıyısı olma durumu', 'Bitki örtüsü çeşitliliği', 'A', 'Doğu Anadolu''da yükselti ve eğim fazla olduğundan akarsular hızlı akar ve yüksek hidroelektrik potansiyeli taşır; Marmara''da ise arazi alçak ve düzdür.', 'kolay'),
  ('q-cog-38', 'cografya', 'cografya-sanayi-ulasim', 'Türkiye''de sanayi tesislerinin özellikle İstanbul, Kocaeli, Bursa ve İzmir çevresinde yoğunlaşmasında aşağıdakilerden hangisi en az etkilidir?', 'Ulaşım ağlarının ve limanların gelişmiş olması', 'Geniş tüketici pazarına ve nitelikli iş gücüne yakınlık', 'Sermaye birikiminin yüksek olması', 'Ortalama yükseltinin diğer bölgelerden fazla olması', 'D', 'Marmara ve Ege kıyıları Türkiye''nin ortalama yükseltisi en düşük alanlarındandır; sanayinin yoğunlaşması ulaşım, pazar, iş gücü ve sermaye avantajlarından kaynaklanır.', 'kolay'),
  ('q-cog-39', 'cografya', 'cografya-sanayi-ulasim', 'Türkiye''de doğu-batı yönlü kara ve demir yolu ulaşımının kuzey-güney yönlü ulaşıma göre daha kolay ve az maliyetli olmasının temel nedeni nedir?', 'Sıradağların genel olarak doğu-batı doğrultusunda uzanması', 'Akarsuların yalnızca kuzey-güney yönünde akması', 'Nüfusun yalnızca doğuda toplanması', 'İklimin batıda daha soğuk olması', 'A', 'Kuzey Anadolu Dağları ve Toroslar doğu-batı yönlü uzandığı için kuzey-güney geçişlerinde tüneller ve geçitler gerekir; bu da maliyeti artırır.', 'kolay'),
  ('q-cog-40', 'cografya', 'cografya-sanayi-ulasim', 'Aşağıdaki limanlardan hangisi demir yolu bağlantısı bulunmadığı için ard bölgesi (hinterlandı) diğerlerine göre daha dardır?', 'İzmir Limanı', 'Mersin Limanı', 'Sinop Limanı', 'Samsun Limanı', 'C', 'Sinop doğal bir liman olmasına rağmen arkasındaki Küre Dağları ulaşımı zorlaştırdığı ve demir yolu bağlantısı olmadığı için hinterlandı dardır.', 'zor'),
  ('q-vat-15', 'vatandaslik', 'vatandaslik-hukuk-temel', 'Bir kimsenin hak ehliyetini kazanması Türk Medeni Kanunu''na göre hangi anda başlar?', '18 yaşını doldurduğunda', 'Sağ olarak tamamıyla doğduğu anda (sağ doğmak şartıyla ana rahmine düştüğü andan itibaren)', 'İlkokul eğitimini tamamladığında', 'Nüfus cüzdanı çıkarıldığında', 'B', 'Türk Medeni Kanunu md. 28''e göre kişilik çocuğun sağ olarak tamamıyla doğduğu anda başlar; çocuk hak ehliyetini sağ doğmak koşuluyla ana rahmine düştüğü andan başlayarak elde eder.', 'orta'),
  ('q-vat-16', 'vatandaslik', 'vatandaslik-hukuk-temel', 'Hukuk kurallarını din, ahlak ve görgü kurallarından ayıran en temel özellik aşağıdakilerden hangisidir?', 'Maddi yaptırıma (devlet zoruyla uygulanabilirliğe) sahip olması', 'Yalnızca sözlü geleneklere dayanması', 'Kişilerin vicdanına bırakılmış olması', 'Zaman içinde hiç değişmemesi', 'A', 'Din, ahlak ve görgü kurallarının yaptırımı manevidir; hukuk kurallarının yaptırımı ise devlet gücüyle desteklenen maddi yaptırımdır.', 'kolay'),
  ('q-vat-17', 'vatandaslik', 'vatandaslik-hukuk-temel', 'Aşağıdaki hukuk dallarından hangisi "Özel Hukuk" dalları arasında yer alır?', 'Ceza Hukuku', 'İdare Hukuku', 'Borçlar Hukuku', 'Vergi Hukuku', 'C', 'Medeni Hukuk, Borçlar Hukuku, Ticaret Hukuku ve Devletler Özel Hukuku özel hukuk dallarıdır; Ceza, İdare ve Vergi hukuku kamu hukuku kapsamındadır.', 'kolay'),
  ('q-vat-18', 'vatandaslik', 'vatandaslik-anayasa', 'Türk tarihinde "Egemenlik kayıtsız şartsız milletindir" ilkesine ilk kez yer veren ve yumuşak anayasa niteliği taşıyan anayasa hangisidir?', '1876 Kanun-i Esasi', '1921 Teşkilat-ı Esasiye Kanunu', '1924 Anayasası', '1961 Anayasası', 'B', '1921 Anayasası (Teşkilat-ı Esasiye), Kurtuluş Savaşı şartlarında hazırlanmış kısa, çerçeve ve değiştirilmesi özel çoğunluk gerektirmediği için tek yumuşak anayasamızdır.', 'orta'),
  ('q-vat-19', 'vatandaslik', 'vatandaslik-anayasa', '1982 Anayasası''nın 2. maddesinde belirtilen Cumhuriyetin nitelikleri arasında aşağıdakilerden hangisi yer almaz?', 'Demokratik, laik ve sosyal bir hukuk devleti olması', 'İnsan haklarına saygılı olması', 'Atatürk milliyetçiliğine bağlı olması', 'Federal devlet yapısına dayanması', 'D', 'Türkiye Cumhuriyeti üniter (tekil) bir devlettir; federal yapı 1982 Anayasası''nda yer almaz.', 'kolay'),
  ('q-vat-20', 'vatandaslik', 'vatandaslik-anayasa', '1982 Anayasası''na göre anayasa değişikliği teklifi TBMM üye tam sayısının en az kaçta kaçı tarafından yazılı olarak yapılabilir?', 'Beşte biri (120 milletvekili)', 'Üçte biri (200 milletvekili)', 'Salt çoğunluğu (301 milletvekili)', 'Üçte ikisi (400 milletvekili)', 'B', 'Anayasa md. 175''e göre Anayasanın değiştirilmesi TBMM üye tam sayısının en az üçte biri (200 milletvekili) tarafından yazıyla teklif edilebilir.', 'zor'),
  ('q-vat-21', 'vatandaslik', 'vatandaslik-temel-haklar', '1982 Anayasası''na göre aşağıdakilerden hangisi "Siyasi Haklar ve Ödevler" bölümünde düzenlenmiştir?', 'Vatan hizmeti ve vergi ödevi', 'Sendika kurma hakkı', 'Mülkiyet hakkı', 'Basın hürriyeti', 'A', 'Türk vatandaşlığı, seçme-seçilme, siyasi parti kurma, kamu hizmetine girme, vatan hizmeti, vergi ödevi ve dilekçe hakkı siyasi hak ve ödevler bölümündedir.', 'orta'),
  ('q-vat-22', 'vatandaslik', 'vatandaslik-temel-haklar', '1982 Anayasası''nın 15. maddesine göre savaş, seferberlik veya olağanüstü hâllerde dahi dokunulamayacak "çekirdek haklar" arasında aşağıdakilerden hangisi yoktur?', 'Suç ve cezaların geçmişe yürütülememesi', 'Kimsenin din, vicdan, düşünce ve kanaatlerini açıklamaya zorlanamaması', 'Suçluluğu mahkeme kararıyla saptanıncaya kadar kimsenin suçlu sayılamaması', 'Seyahat ve yerleşme hürriyeti', 'D', 'Yaşama hakkı (savaş hukuku istisnası hariç), maddi-manevi bütünlük, din/vicdan/düşünce açıklamaya zorlanamama, suçların geçmişe yürümemesi ve masumiyet karinesi çekirdek haklardır; seyahat hürriyeti bunlardan biri değildir.', 'zor'),
  ('q-vat-23', 'vatandaslik', 'vatandaslik-temel-haklar', '1982 Anayasası''na göre herkes önceden izin almaksızın silahsız ve saldırısız toplantı ve gösteri yürüyüşü düzenleme hakkına sahiptir. Bu hak hangi temel hak kategorisinde yer alır?', 'Kişinin hakları ve ödevleri', 'Sosyal ve ekonomik haklar', 'Siyasi haklar', 'Mali haklar', 'A', 'Dernek kurma ile toplantı ve gösteri yürüyüşü düzenleme hakkı, 1982 Anayasası''nda "Kişinin Hakları ve Ödevleri" bölümünde düzenlenmiştir.', 'orta'),
  ('q-vat-24', 'vatandaslik', 'vatandaslik-yasama', '1982 Anayasası''na göre kanun teklif etmeye yetkili olanlar aşağıdakilerden hangisidir?', 'Yalnızca Cumhurbaşkanı', 'Milletvekilleri', 'Bakanlar', 'Anayasa Mahkemesi üyeleri', 'B', '2017 değişikliği sonrası kanun teklif etme yetkisi yalnızca milletvekillerine aittir (Bütçe ve Kesin Hesap kanun teklifleri Cumhurbaşkanı tarafından sunulur).', 'kolay'),
  ('q-vat-25', 'vatandaslik', 'vatandaslik-yasama', 'TBMM''nin genel ve özel af ilanına karar verebilmesi için gereken karar yeter sayısı aşağıdakilerden hangisidir?', 'Toplantıya katılanların salt çoğunluğu', 'Üye tam sayısının salt çoğunluğu (301)', 'Üye tam sayısının beşte üç çoğunluğu (360)', 'Üye tam sayısının üçte iki çoğunluğu (400)', 'C', 'Anayasa md. 87''ye göre TBMM, üye tam sayısının beşte üç (360) çoğunluğunun kararı ile genel ve özel af ilan edebilir (orman suçları hariç).', 'zor'),
  ('q-vat-26', 'vatandaslik', 'vatandaslik-yasama', 'TBMM''nin bilgi edinme ve denetim yolları arasında aşağıdakilerden hangisi yer almaz?', 'Meclis araştırması', 'Genel görüşme', 'Yazılı soru', 'Gensoru', 'D', '2017 Anayasa değişikliği ile gensoru ve sözlü soru kaldırılmıştır. Mevcut denetim yolları: Meclis araştırması, genel görüşme, Meclis soruşturması ve yazılı sorudur.', 'orta'),
  ('q-vat-27', 'vatandaslik', 'vatandaslik-yurutme', '1982 Anayasası''na göre Cumhurbaşkanı seçilebilmek için aranan yaş şartı aşağıdakilerden hangisidir?', '30 yaşını doldurmuş olmak', '35 yaşını doldurmuş olmak', '40 yaşını doldurmuş olmak', '45 yaşını doldurmuş olmak', 'C', 'Anayasa md. 101''e göre Cumhurbaşkanı, kırk yaşını doldurmuş, yükseköğrenim yapmış ve milletvekili seçilme yeterliliğine sahip Türk vatandaşları arasından halk tarafından seçilir.', 'kolay'),
  ('q-vat-28', 'vatandaslik', 'vatandaslik-yurutme', '1982 Anayasası''na göre olağanüstü hâl (OHAL) ilan etme yetkisi kime aittir ve en fazla ne kadar süreyle ilan edilebilir?', 'TBMM – 3 ay', 'Cumhurbaşkanı – 6 ay', 'İçişleri Bakanı – 4 ay', 'Milli Güvenlik Kurulu – 6 ay', 'B', 'Cumhurbaşkanı, Anayasa''da sayılan sebeplerle yurdun tamamında veya bir bölgesinde süresi altı ayı geçmemek üzere olağanüstü hâl ilan edebilir; karar aynı gün TBMM onayına sunulur.', 'orta'),
  ('q-vat-29', 'vatandaslik', 'vatandaslik-yurutme', 'Cumhurbaşkanlığına bağlı olarak idarenin hukuka uygunluğunu, düzenli ve verimli şekilde yürütülmesini sağlamak amacıyla inceleme, araştırma ve denetleme yapan kurum hangisidir?', 'Devlet Denetleme Kurulu (DDK)', 'Kamu Denetçiliği Kurumu', 'Yüksek Seçim Kurulu', 'Hakimler ve Savcılar Kurulu', 'A', 'Devlet Denetleme Kurulu (DDK) Cumhurbaşkanlığına bağlıdır; yargı organları hariç tüm kamu kurum ve kuruluşlarında denetleme yapabilir.', 'orta'),
  ('q-vat-30', 'vatandaslik', 'vatandaslik-yargi', 'Adli ve idari yargı mercileri arasındaki görev ve hüküm uyuşmazlıklarını kesin olarak çözmeye yetkili yüksek mahkeme aşağıdakilerden hangisidir?', 'Yargıtay', 'Danıştay', 'Uyuşmazlık Mahkemesi', 'Anayasa Mahkemesi', 'C', 'Uyuşmazlık Mahkemesi, adli ve idari yargı mercileri arasındaki görev ve hüküm uyuşmazlıklarını kesin olarak çözer; başkanlığını Anayasa Mahkemesi''nce kendi üyeleri arasından görevlendirilen üye yapar.', 'kolay'),
  ('q-vat-31', 'vatandaslik', 'vatandaslik-yargi', '1982 Anayasası''na göre Hakimler ve Savcılar Kurulu (HSK) kaç üyeden oluşur ve kurulun başkanı kimdir?', '13 üye – Adalet Bakanı', '15 üye – Yargıtay Başkanı', '11 üye – Anayasa Mahkemesi Başkanı', '22 üye – Cumhurbaşkanı', 'A', '2017 değişikliği ile HSK 13 üyeden oluşur ve 2 daire hâlinde çalışır. Kurulun başkanı Adalet Bakanı, tabii üyesi ise Adalet Bakanlığı ilgili bakan yardımcısıdır.', 'orta'),
  ('q-vat-32', 'vatandaslik', 'vatandaslik-yargi', 'Anayasa Mahkemesi''ne bireysel başvuru hakkı Türk hukuk sistemine hangi yıldaki Anayasa değişikliği ile girmiştir?', '1995', '2001', '2010', '2017', 'C', '2010 Anayasa değişikliği ile herkesin, Anayasa''da güvence altına alınmış temel hak ve özgürlüklerinden AİHS kapsamındaki herhangi birinin kamu gücü tarafından ihlal edildiği iddiasıyla Anayasa Mahkemesi''ne başvurabilmesi kabul edilmiştir.', 'orta'),
  ('q-vat-33', 'vatandaslik', 'vatandaslik-idare', 'Türk idare teşkilatında illerin yönetimi aşağıdaki ilkelerden hangisine dayanır?', 'Yetki genişliği', 'Kuvvetler birliği', 'Federatif özerklik', 'Yargı bağımsızlığı', 'A', '1982 Anayasası md. 126''ya göre illerin idaresi yetki genişliği esasına dayanır; bu yetkiyi ilde yalnızca vali kullanır.', 'kolay'),
  ('q-vat-34', 'vatandaslik', 'vatandaslik-idare', '657 sayılı Devlet Memurları Kanunu''na göre memurlara verilebilecek en hafif disiplin cezası aşağıdakilerden hangisidir?', 'Uyarma', 'Kınama', 'Aylıktan kesme', 'Kademe ilerlemesinin durdurulması', 'A', '657 sayılı Kanun''da disiplin cezaları hafiften ağıra doğru: Uyarma, Kınama, Aylıktan kesme, Kademe ilerlemesinin durdurulması ve Devlet memurluğundan çıkarma şeklindedir.', 'kolay'),
  ('q-vat-35', 'vatandaslik', 'vatandaslik-idare', 'Aşağıdakilerden hangisi hizmet yerinden yönetim kuruluşları arasında yer alır?', 'İlçe Kaymakamlığı', 'Büyükşehir Belediyesi', 'Üniversiteler ve TRT', 'İçişleri Bakanlığı', 'C', 'Üniversiteler, TRT, TÜBİTAK, SGK ve barolar belirli bir kamu hizmetini yürütmek üzere kurulmuş hizmet yerinden yönetim kuruluşlarıdır.', 'orta')
on conflict (id) do update set question_text = excluded.question_text, explanation = excluded.explanation, difficulty = excluded.difficulty;
