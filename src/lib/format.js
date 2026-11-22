// Friendly dates and times. The database keeps "2026-11-15" and "10:20";
// the user sees "Sun, 15 Nov" and "10:20 AM" (or the Arabic version).
import i18n from "@/i18n/i18n";

// The browser locale for the current language (Latin digits in both)
function locale() {
  return i18n.language === "ar" ? "ar-EG-u-nu-latn" : "en-GB";
}

// "2026-11-15" -> Date at local midnight
const toDate = (date) => new Date(`${date}T00:00:00`);

// Date -> "2026-11-15"
export function toDateString(d) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}

export const today = () => toDateString(new Date());

// "2026-11-15" + 2 -> "2026-11-17"
export function addDays(date, days) {
  const d = toDate(date);
  d.setDate(d.getDate() + days);
  return toDateString(d);
}

// The next N days starting today: ["2026-11-15", "2026-11-16", ...]
export function nextDays(count) {
  return Array.from({ length: count }, (_, i) => addDays(today(), i));
}

// 0 = Sunday ... 6 = Saturday
export const dayOfWeek = (date) => toDate(date).getDay();

// "2026-11-15" -> "Sun, 15 Nov"
export function formatDate(date) {
  return toDate(date).toLocaleDateString(locale(), { weekday: "short", day: "numeric", month: "short" });
}

// "2026-11-15" -> "Sunday, 15 November 2026"
export function formatLongDate(date) {
  return toDate(date).toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

// "14:20" -> "2:20 PM"
export function formatTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const d = new Date();
  d.setHours(hours, minutes);
  return d.toLocaleTimeString(locale(), { hour: "numeric", minute: "2-digit", hour12: true });
}

// "2026-11-15", "14:20" -> "Sun, 15 Nov · 2:20 PM"
export function formatDateTime(date, time) {
  return `${formatDate(date)} · ${formatTime(time)}`;
}

// 0 -> "Sunday" (or "الأحد")
export function dayName(day) {
  const sunday = new Date(2024, 0, 7); // a Sunday
  sunday.setDate(sunday.getDate() + day);
  return sunday.toLocaleDateString(locale(), { weekday: "long" });
}

// A database timestamp -> "15 Nov, 2:20 PM" (used for notifications)
export function formatTimestamp(value) {
  return new Date(value).toLocaleString(locale(), { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });
}

// 300 -> "300 EGP" / "300 ج.م"
export function formatMoney(amount) {
  return `${amount} ${i18n.t("common.currency")}`;
}

// Specialty names are saved in English; show the Arabic name when it is in the translation file
export function specialtyName(name) {
  return i18n.t(`specialties.${name}`, { defaultValue: name });
}

// "2026-11-15" -> "Sun"   and   "2026-11-15" -> "15 Nov"  (used on the day chips)
export function formatWeekday(date) {
  return toDate(date).toLocaleDateString(locale(), { weekday: "short" });
}
export function formatDayMonth(date) {
  return toDate(date).toLocaleDateString(locale(), { day: "numeric", month: "short" });
}

// "1998-05-10" -> "10 May 1998" (used for the date of birth)
export function formatDateWithYear(date) {
  return toDate(date).toLocaleDateString(locale(), { day: "numeric", month: "long", year: "numeric" });
}
