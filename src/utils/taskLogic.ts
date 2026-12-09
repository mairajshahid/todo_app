import type {
  FilterState,
  NavView,
  RecurrenceRule,
  SortDirection,
  SortField,
  Task,
  TaskDraft,
} from '../types/task';
import { PRIORITY_WEIGHT } from './constants';
import {
  isDueTodayOrOverdue,
  isUpcoming,
  parseDateSafe,
  toDateTimeLocalValue,
} from './dateHelpers';

export interface ValidationResult {
  valid: boolean;
  errors: {
    title?: string;
    reminderAt?: string;
  };
}

export function validateTaskDraft(draft: TaskDraft): ValidationResult {
  const errors: ValidationResult['errors'] = {};
  const trimmedTitle = draft.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length > 200) {
    errors.title = 'Task title must be 200 characters or fewer.';
  }

  if (draft.reminderAt) {
    const parsedReminder = parseDateSafe(draft.reminderAt);
    if (!parsedReminder) {
      errors.reminderAt = 'Reminder date and time is invalid.';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createTaskRecord(
  draft: TaskDraft,
  id: string,
  now = new Date()
): Task {
  const isoNow = now.toISOString();
  return {
    id,
    title: draft.title.trim(),
    description: draft.description.trim(),
    dueDate: draft.dueDate || null,
    priority: draft.priority,
    categoryId: draft.categoryId,
    isCompleted: false,
    completedAt: null,
    createdAt: isoNow,
    updatedAt: isoNow,
    reminderAt: draft.reminderAt || null,
    reminderFired: false,
    recurrence: draft.recurrence ?? 'none',
    subtasks: (draft.subtasks ?? [])
      .map((s) => ({ ...s, title: s.title.trim() }))
      .filter((s) => s.title.length > 0),
  };
}

export function updateTaskRecord(
  existing: Task,
  draft: TaskDraft,
  now = new Date()
): Task {
  const reminderChanged = (existing.reminderAt ?? null) !== (draft.reminderAt ?? null);
  return {
    ...existing,
    title: draft.title.trim(),
    description: draft.description.trim(),
    dueDate: draft.dueDate || null,
    priority: draft.priority,
    categoryId: draft.categoryId,
    updatedAt: now.toISOString(),
    reminderAt: draft.reminderAt || null,
    reminderFired: reminderChanged ? false : existing.reminderFired,
    recurrence: draft.recurrence ?? existing.recurrence ?? 'none',
    subtasks: (draft.subtasks ?? existing.subtasks ?? [])
      .map((s) => ({ ...s, title: s.title.trim() }))
      .filter((s) => s.title.length > 0),
  };
}

export function advanceDateByRecurrence(
  dateStr: string | null,
  recurrence: RecurrenceRule,
  fallbackNow = new Date()
): string | null {
  if (recurrence === 'none') return dateStr;
  const base = parseDateSafe(dateStr) ?? new Date(fallbackNow);
  const next = new Date(base);

  if (recurrence === 'daily') {
    next.setDate(next.getDate() + 1);
  } else if (recurrence === 'weekly') {
    next.setDate(next.getDate() + 7);
  } else if (recurrence === 'monthly') {
    next.setMonth(next.getMonth() + 1);
  }

  return toDateTimeLocalValue(next.toISOString());
}

export function createNextRecurringTask(
  completedTask: Task,
  newId: string,
  now = new Date()
): Task | null {
  const rule = completedTask.recurrence ?? 'none';
  if (rule === 'none') return null;

  const nextDue = advanceDateByRecurrence(completedTask.dueDate, rule, now);
  const nextReminder = completedTask.reminderAt
    ? advanceDateByRecurrence(completedTask.reminderAt, rule, now)
    : null;

  const isoNow = now.toISOString();
  return {
    ...completedTask,
    id: newId,
    dueDate: nextDue,
    reminderAt: nextReminder,
    reminderFired: false,
    isCompleted: false,
    completedAt: null,
    createdAt: isoNow,
    updatedAt: isoNow,
    subtasks: (completedTask.subtasks ?? []).map((s, idx) => ({
      ...s,
      id: `${newId}-sub-${idx}`,
      isCompleted: false,
    })),
  };
}

export function sortTasks(
  tasks: Task[],
  sortBy: SortField,
  sortDirection: SortDirection
): Task[] {
  const multiplier = sortDirection === 'asc' ? 1 : -1;

  return [...tasks].sort((a, b) => {
    if (sortBy === 'priority') {
      const diff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (diff !== 0) return diff * multiplier;
    } else if (sortBy === 'status') {
      const diff = Number(a.isCompleted) - Number(b.isCompleted);
      if (diff !== 0) return diff * multiplier;
    } else if (sortBy === 'dueDate') {
      const dateA = parseDateSafe(a.dueDate);
      const dateB = parseDateSafe(b.dueDate);
      if (dateA && dateB) {
        const diff = dateA.getTime() - dateB.getTime();
        if (diff !== 0) return diff * multiplier;
      } else if (dateA && !dateB) {
        return -1;
      } else if (!dateA && dateB) {
        return 1;
      }
    }

    const createdA = parseDateSafe(a.createdAt)?.getTime() ?? 0;
    const createdB = parseDateSafe(b.createdAt)?.getTime() ?? 0;
    return (createdB - createdA) * (sortBy === 'createdAt' ? multiplier : 1);
  });
}

export function filterTasks(
  tasks: Task[],
  filter: FilterState,
  navView: NavView,
  now = new Date()
): Task[] {
  const query = filter.search.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (navView === 'today') {
      if (task.isCompleted || !isDueTodayOrOverdue(task.dueDate, now)) {
        return false;
      }
    } else if (navView === 'upcoming') {
      if (task.isCompleted || !isUpcoming(task.dueDate, now)) {
        return false;
      }
    } else if (navView === 'completed') {
      if (!task.isCompleted) {
        return false;
      }
    }

    if (filter.status === 'active' && task.isCompleted) return false;
    if (filter.status === 'completed' && !task.isCompleted) return false;

    if (filter.categoryId !== 'all' && task.categoryId !== filter.categoryId) {
      return false;
    }

    if (filter.priority !== 'all' && task.priority !== filter.priority) {
      return false;
    }

    if (query) {
      const subtaskText = (task.subtasks ?? []).map((s) => s.title).join(' ');
      const haystack = `${task.title} ${task.description} ${subtaskText}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });

  return sortTasks(filtered, filter.sortBy, filter.sortDirection);
}

export interface GroupedTasks {
  today: Task[];
  upcoming: Task[];
  completed: Task[];
}

export function groupTasksForHome(tasks: Task[], now = new Date()): GroupedTasks {
  const today: Task[] = [];
  const upcoming: Task[] = [];
  const completed: Task[] = [];

  for (const task of tasks) {
    if (task.isCompleted) {
      completed.push(task);
    } else if (isDueTodayOrOverdue(task.dueDate, now)) {
      today.push(task);
    } else {
      upcoming.push(task);
    }
  }

  return { today, upcoming, completed };
}

export function getDueReminders(tasks: Task[], now = new Date()): Task[] {
  const nowMs = now.getTime();
  return tasks.filter((task) => {
    if (task.isCompleted || task.reminderFired || !task.reminderAt) return false;
    const reminderDate = parseDateSafe(task.reminderAt);
    if (!reminderDate) return false;
    return reminderDate.getTime() <= nowMs;
  });
}

export function computeTaskCounts(tasks: Task[], now = new Date()) {
  let active = 0;
  let today = 0;
  let upcoming = 0;
  let completed = 0;

  for (const task of tasks) {
    if (task.isCompleted) {
      completed += 1;
    } else {
      active += 1;
      if (isDueTodayOrOverdue(task.dueDate, now)) {
        today += 1;
      } else {
        upcoming += 1;
      }
    }
  }

  return {
    all: tasks.length,
    active,
    today,
    upcoming,
    completed,
  };
}
