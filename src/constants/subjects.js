/**
 * KPSS ders yapısı (müfredat başlıkları).
 * Bu dosya soru verisi DEĞİLDİR; yalnızca derslerin adlarını, gruplarını ve
 * görsel kimliklerini tanımlar. İleride bu liste Supabase'deki `subjects`
 * tablosundan gelecek şekilde değiştirilebilir; `id` alanları eşleşme anahtarıdır.
 */
export const SUBJECT_GROUPS = [
  { id: 'genel-yetenek', title: 'Genel Yetenek' },
  { id: 'genel-kultur', title: 'Genel Kültür' },
  { id: 'egitim-bilimleri', title: 'Eğitim Bilimleri' },
];

export const SUBJECTS = [
  { id: 'turkce', groupId: 'genel-yetenek', title: 'Türkçe', icon: 'book-outline', colorKey: 'turkce' },
  { id: 'matematik', groupId: 'genel-yetenek', title: 'Matematik', icon: 'calculator-outline', colorKey: 'matematik' },
  { id: 'tarih', groupId: 'genel-kultur', title: 'Tarih', icon: 'hourglass-outline', colorKey: 'tarih' },
  { id: 'cografya', groupId: 'genel-kultur', title: 'Coğrafya', icon: 'earth-outline', colorKey: 'cografya' },
  { id: 'vatandaslik', groupId: 'genel-kultur', title: 'Vatandaşlık', icon: 'shield-checkmark-outline', colorKey: 'vatandaslik' },
  { id: 'guncel', groupId: 'genel-kultur', title: 'Güncel Bilgiler', icon: 'newspaper-outline', colorKey: 'guncel' },
  { id: 'egitim', groupId: 'egitim-bilimleri', title: 'Eğitim Bilimleri', icon: 'school-outline', colorKey: 'egitim' },
];

export function getSubjectById(id) {
  return SUBJECTS.find((s) => s.id === id) ?? null;
}
