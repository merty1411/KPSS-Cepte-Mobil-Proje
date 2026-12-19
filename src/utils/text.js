/**
 * Türkçe kurallarına uygun büyük harfe çevirme.
 * JS motorlarının yerel ayar desteğine bağlı kalmamak için i/ı harfleri elle dönüştürülür.
 */
export function toUpperTr(text = '') {
  return String(text).replace(/i/g, 'İ').replace(/ı/g, 'I').toUpperCase();
}
