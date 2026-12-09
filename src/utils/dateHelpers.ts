export function parseDateSafe(dateStr: string | null | undefined): Date | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isToday(dateStr: string | null, now = new Date()): boolean {
  const date = parseDateSafe(dateStr);
  if (!date) return false;
  return isSameDay(date, now);
}

export function isOverdue(
  dateStr: string | null,
  isCompleted: boolean,
  now = new Date()
): boolean {
  if (isCompleted) return false;
  const date = parseDateSafe(dateStr);
  if (!date) return false;
  return date.getTime() < now.getTime();
}

export function isDueTodayOrOverdue(dateStr: string | null, now = new Date()): boolean {
  const date = parseDateSafe(dateStr);
  if (!date) return false;
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );
  return date.getTime() <= endOfToday.getTime();
}

export function isUpcoming(dateStr: string | null, now = new Date()): boolean {
  const date = parseDateSafe(dateStr);
  if (!date) return true; // Undated active tasks belong in Upcoming
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );
  return date.getTime() > endOfToday.getTime();
}

export function formatDueDateLabel(dateStr: string | null, now = new Date()): string {
  const date = parseDateSafe(dateStr);
  if (!date) return 'No due date';

  const today = startOfDay(now);
  const targetDay = startOfDay(date);
  const diffDays = Math.round((targetDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (diffDays === 0) return `Today, ${timePart}`;
  if (diffDays === 1) return `Tomorrow, ${timePart}`;
  if (diffDays === -1) return `Yesterday, ${timePart}`;

  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });

  return `${datePart}, ${timePart}`;
}

export function formatReminderLabel(dateStr: string | null, now = new Date()): string {
  const date = parseDateSafe(dateStr);
  if (!date) return '';
  return formatDueDateLabel(dateStr, now);
}

export function toDateTimeLocalValue(dateStr: string | null): string {
  const date = parseDateSafe(dateStr);
  if (!date) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
