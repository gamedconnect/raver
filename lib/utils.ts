import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow } from "date-fns";
import { de } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEventDate(date: Date | string) {
  return format(new Date(date), "EEE, dd. MMM yyyy", { locale: de });
}

export function formatEventTime(date: Date | string) {
  return format(new Date(date), "HH:mm");
}

export function formatRelative(date: Date | string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: de });
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getAvailability(sold: number, total: number) {
  const pct = (sold / total) * 100;
  if (pct >= 95) return { label: "Sold Out", color: "text-red-500" };
  if (pct >= 80) return { label: "Fast ausverkauft", color: "text-orange-400" };
  if (pct >= 50) return { label: "Begrenzt verfügbar", color: "text-yellow-400" };
  return { label: "Verfügbar", color: "text-green-400" };
}

export function isAdmin(role?: string) {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function isModerator(role?: string) {
  return role === "MODERATOR" || isAdmin(role);
}

export function formatPrice(cents: number, currency = "EUR") {
  return new Intl.NumberFormat("de-AT", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function isOrganizerRole(role?: string) {
  return (
    role === "ORGANIZER_OWNER" ||
    role === "EVENT_MANAGER" ||
    role === "TICKET_MANAGER" ||
    role === "CHECK_IN_STAFF" ||
    isAdmin(role)
  );
}
