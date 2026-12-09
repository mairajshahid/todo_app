import type { Task } from '../types/task';
import { formatDueDateLabel } from '../utils/dateHelpers';

export type NotificationPermissionState =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

export function getNotificationPermissionState(): NotificationPermissionState {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return getNotificationPermissionState();
  }
}

export function triggerLocalNotification(task: Task): boolean {
  if (
    typeof window === 'undefined' ||
    typeof Notification === 'undefined' ||
    Notification.permission !== 'granted'
  ) {
    return false;
  }

  try {
    const body = task.dueDate
      ? `Due ${formatDueDateLabel(task.dueDate)}`
      : task.description || 'Scheduled task reminder';
    new Notification(`Reminder: ${task.title}`, {
      body,
      tag: `taskline-reminder-${task.id}`,
    });
    return true;
  } catch {
    return false;
  }
}
