/**
 * DEMO MÜFREDAT VERİSİ
 * --------------------
 * Supabase bağlantısı henüz yapılandırılmadığında geliştirme ve test amaçlı
 * kullanılan ders ve konu tanımlarıdır. Supabase bağlandığında bu veriler
 * doğrudan `subjects` ve `topics` tablolarından okunur.
 *
 * Türkçe ve Matematik dersleri mimaride hazırdır (`is_active: false`);
 * ilk sürümde ana odak Tarih, Coğrafya ve Vatandaşlık derslerindedir.
 */

export const DEMO_SUBJECTS = [
  {
    id: 'tarih',
    title: 'Tarih',
    group_id: 'genel-kultur',
    group_title: 'Genel Kültür',
    icon: 'hourglass-outline',
    color_key: 'tarih',
    is_active: true,
    sort_order: 1,
  },
  {
    id: 'cografya',
    title: 'Coğrafya',
    group_id: 'genel-kultur',
    group_title: 'Genel Kültür',
    icon: 'earth-outline',
    color_key: 'cografya',
    is_active: true,
    sort_order: 2,
  },
  {
    id: 'vatandaslik',
    title: 'Vatandaşlık',
    group_id: 'genel-kultur',
    group_title: 'Genel Kültür',
    icon: 'shield-checkmark-outline',
    color_key: 'vatandaslik',
    is_active: true,
    sort_order: 3,
  },
  {
    id: 'turkce',
    title: 'Türkçe',
    group_id: 'genel-yetenek',
    group_title: 'Genel Yetenek',
    icon: 'book-outline',
    color_key: 'turkce',
    is_active: false,
    sort_order: 4,
  },
  {
    id: 'matematik',
    title: 'Matematik',
    group_id: 'genel-yetenek',
    group_title: 'Genel Yetenek',
    icon: 'calculator-outline',
    color_key: 'matematik',
    is_active: false,
    sort_order: 5,
  },
];

export const DEMO_TOPICS = [
  // Tarih
  { id: 'tarih-islamiyet-oncesi', subject_id: 'tarih', title: 'İslamiyet Öncesi Türk Tarihi', sort_order: 1 },
  { id: 'tarih-ilk-turk-islam', subject_id: 'tarih', title: 'İlk Türk İslam Devletleri', sort_order: 2 },
  { id: 'tarih-osmanli', subject_id: 'tarih', title: 'Osmanlı Tarihi', sort_order: 3 },
  { id: 'tarih-osmanli-kultur', subject_id: 'tarih', title: 'Osmanlı Kültür ve Medeniyeti', sort_order: 4 },
  { id: 'tarih-kurtulus-savasi', subject_id: 'tarih', title: 'Kurtuluş Savaşı', sort_order: 5 },
  { id: 'tarih-ataturk-inkilap', subject_id: 'tarih', title: 'Atatürk İlkeleri ve İnkılap Tarihi', sort_order: 6 },
  { id: 'tarih-cagdas', subject_id: 'tarih', title: 'Çağdaş Türk ve Dünya Tarihi', sort_order: 7 },

  // Coğrafya
  { id: 'cografya-konum', subject_id: 'cografya', title: "Türkiye'nin Coğrafi Konumu", sort_order: 1 },
  { id: 'cografya-yer-sekilleri', subject_id: 'cografya', title: 'Yer Şekilleri', sort_order: 2 },
  { id: 'cografya-iklim', subject_id: 'cografya', title: 'İklim ve Bitki Örtüsü', sort_order: 3 },
  { id: 'cografya-nufus', subject_id: 'cografya', title: 'Nüfus ve Yerleşme', sort_order: 4 },
  { id: 'cografya-tarim', subject_id: 'cografya', title: 'Tarım', sort_order: 5 },
  { id: 'cografya-hayvancilik', subject_id: 'cografya', title: 'Hayvancılık', sort_order: 6 },
  { id: 'cografya-madenler', subject_id: 'cografya', title: 'Madenler ve Enerji Kaynakları', sort_order: 7 },
  { id: 'cografya-sanayi-ulasim', subject_id: 'cografya', title: 'Sanayi ve Ulaşım', sort_order: 8 },

  // Vatandaşlık
  { id: 'vatandaslik-hukuk-temel', subject_id: 'vatandaslik', title: 'Hukukun Temel Kavramları', sort_order: 1 },
  { id: 'vatandaslik-anayasa', subject_id: 'vatandaslik', title: 'Anayasa Hukuku', sort_order: 2 },
  { id: 'vatandaslik-temel-haklar', subject_id: 'vatandaslik', title: 'Temel Hak ve Özgürlükler', sort_order: 3 },
  { id: 'vatandaslik-yasama', subject_id: 'vatandaslik', title: 'Yasama', sort_order: 4 },
  { id: 'vatandaslik-yurutme', subject_id: 'vatandaslik', title: 'Yürütme', sort_order: 5 },
  { id: 'vatandaslik-yargi', subject_id: 'vatandaslik', title: 'Yargı', sort_order: 6 },
  { id: 'vatandaslik-idare', subject_id: 'vatandaslik', title: 'İdare Hukuku', sort_order: 7 },
];
