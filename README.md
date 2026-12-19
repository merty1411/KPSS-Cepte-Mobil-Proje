# KPSS Hazırlık

React Native + Expo (SDK 58) ile geliştirilen KPSS hazırlık uygulaması.

## Çalıştırma

```bash
npm install
cp .env.example .env.local   # Supabase bilgilerini girin (isteğe bağlı)
npx expo start               # Expo Go ile QR kodu okutun
```

Supabase bilgileri girilmeden de uygulama açılır; giriş ekranında uyarı gösterilir.
Geliştirme modunda "Önizleme ile devam et" ile ana ekranlar incelenebilir
(sahte veri yoktur, üretim derlemesinde bu seçenek görünmez).

## Klasör yapısı

```
App.js                     Global sağlayıcılar (SafeArea, Auth) + RootNavigator
src/
  theme/                   Tasarım belirteçleri: renk, tipografi, boşluk, gölge
  components/
    ui/                    Genel tasarım sistemi bileşenleri (Button, Card, TextField…)
    common/                Uygulamaya özgü ortak parçalar (BrandMark, LoadingView)
    auth/ home/ lessons/   Özellik bazlı küçük bileşenler
  navigation/              Root / Auth / App (stack) / MainTab navigatörleri, rota adları
  screens/<özellik>/       Ekranlar (yalnızca UI + hook kullanımı)
  context/                 AuthContext (oturum durumu)
  hooks/                   useAuth
  services/                Supabase'e erişen tek katman (authService)
  lib/                     Supabase istemcisi
  config/                  Ortam değişkenleri
  constants/               Ders yapısı (müfredat başlıkları)
  utils/                   Doğrulama, hata çevirisi, metin yardımcıları
```

Veri akışı: `Ekran → hook/context → services → lib/supabase`.
Yeni bir özellik (ör. sorular) için `services/questionService.js` eklenip ekranlarda kullanılır.
