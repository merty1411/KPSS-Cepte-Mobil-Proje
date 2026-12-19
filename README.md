# KPSS Cepte

React Native + Expo (SDK 58) ve Supabase (Auth + PostgreSQL) ile geliştirilen KPSS hazırlık ve soru çözme mobil uygulaması.

- **Canlı Uygulama (Expo EAS Hosting):** https://merty1411-kpss-hazirlik.expo.app
- **GitHub Deposu:** https://github.com/merty1411/KPSS-Cepte-Mobil-Proje

## Kurulum ve Çalıştırma

```bash
npm install
cp .env.example .env.local   # Supabase URL ve Publishable/Anon Key bilgilerini girin
npx expo start               # Expo Go ile QR kodu okutun
```

## Supabase Kurulumu

1. Supabase Dashboard > **SQL Editor** ekranını açın.
2. Önce [`supabase/schema.sql`](./supabase/schema.sql) dosyasını çalıştırın (tablolar, trigger ve RLS politikaları).
3. Ardından [`supabase/seed.sql`](./supabase/seed.sql) dosyasını çalıştırın (dersler, 22 konu ve 44 özgün örnek soru).
4. **Project Settings > API** bölümündeki `Project URL` ve `Publishable / anon key` değerlerini `.env.local` dosyasına yazın.
5. Sunucuyu önbelleği temizleyerek başlatın: `npx expo start -c`.

> Supabase bilgileri henüz girilmediyse uygulama çökmez; giriş ekranında geliştirme amaçlı **"Önizleme ile devam et"** seçeneğiyle yerel demo deposu (`AsyncStorage`) üzerinden tüm özellikler test edilebilir.

## Mimari

Veri akışı: `Ekran → Hook / Context → Services → Supabase (veya Demo Store)`

- `supabase/` – PostgreSQL şeması, RLS politikaları ve özgün soru seed SQL dosyaları
- `src/theme/` – Renk paleti, tipografi, boşluk, gölge ve ders renkleri
- `src/components/ui/` – 15 temel tasarım sistemi bileşeni
- `src/components/quiz/` – Soru seçenekleri ve çözüm açıklaması bileşenleri
- `src/components/stats/` – Son 7 gün çubuk grafiği
- `src/navigation/` – Auth, MainTabs (5 sekme) ve App Stack navigatörleri
- `src/screens/` – Giriş, Kayıt, Şifremi Unuttum, Şifre Değiştir, Ana Sayfa, Dersler, Konular, Test, Test Sonucu, Testlerim, Favoriler, Soru Detayı, Yanlışlarım, İstatistikler, Profil, Profili Düzenle
- `src/services/` – `authService`, `curriculumService`, `quizService`, `favoriteService`, `statsService`, `profileService`, `demoStore`
- `src/data/` – Supabase bağlanmadığında kullanılan açıkça ayrılmış demo müfredat ve soru bankası
