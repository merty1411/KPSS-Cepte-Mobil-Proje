/**
 * Süre ve tarih biçimlendirme yardımcıları (Türkçe).
 */

export function formatDuration(totalSeconds = 0) {
  const sec = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  if (mins === 0) return `${rem} sn`;
  if (rem === 0) return `${mins} dk`;
  return `${mins} dk ${rem} sn`;
}

export function formatShortDate(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${day}.${month}.${d.getFullYear()} · ${hours}:${mins}`;
  } catch {
    return '';
  }
}

export function formatDifficultyLabel(difficulty) {
  switch (difficulty) {
    case 'kolay':
      return { label: 'Kolay', tone: 'success' };
    case 'zor':
      return { label: 'Zor', tone: 'danger' };
    default:
      return { label: 'Orta', tone: 'accent' };
  }
}
