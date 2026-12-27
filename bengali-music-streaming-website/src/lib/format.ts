const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBn(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)]);
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatDurationBn(totalSeconds: number): string {
  return toBn(formatDuration(totalSeconds));
}

export function formatCount(value: number): string {
  if (!Number.isFinite(value)) return "০";
  if (value >= 10_000_000) return `${toBn((value / 10_000_000).toFixed(1))} কোটি`;
  if (value >= 100_000) return `${toBn((value / 100_000).toFixed(1))} লাখ`;
  if (value >= 1_000) return `${toBn(Math.round(value / 1000))} হাজার`;
  return toBn(value);
}

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export const MOOD_LABELS: Record<string, string> = {
  romantic: "রোমান্টিক",
  sad: "মন খারাপ",
  energetic: "এনার্জেটিক",
  devotional: "ভক্তিমূলক",
  classic: "ক্লাসিক",
  patriotic: "দেশপ্রেম",
  party: "পার্টি",
  chill: "চিল",
};

export function moodLabel(mood: string): string {
  return MOOD_LABELS[mood] ?? mood;
}

export function displayTitle(song: { title: string; titleBn: string | null }): string {
  return song.titleBn?.trim() ? song.titleBn : song.title;
}
