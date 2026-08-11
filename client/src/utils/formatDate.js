import { format, formatDistanceToNow, isPast, isToday } from "date-fns";

export function formatDate(date, pattern = "MMM d, yyyy") {
  if (!date) return "—";
  return format(new Date(date), pattern);
}

export function formatRelative(date) {
  if (!date) return "—";
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function isOverdue(date) {
  if (!date) return false;
  return isPast(new Date(date)) && !isToday(new Date(date));
}

export function isDueToday(date) {
  if (!date) return false;
  return isToday(new Date(date));
}
