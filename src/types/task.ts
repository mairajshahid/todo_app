export type Priority = 'low' | 'medium' | 'high';

export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'monthly';

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export type NavView =
  | 'all'
  | 'today'
  | 'upcoming'
  | 'completed'
  | 'calendar'
  | 'analytics'
  | 'settings';

export type SortField = 'dueDate' | 'priority' | 'status' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export type ThemeMode = 'light' | 'dark';

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string | null; // ISO string or YYYY-MM-DDTHH:mm local ISO
  priority: Priority;
  categoryId: string;
  isCompleted: boolean;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  reminderAt: string | null; // ISO datetime string
  reminderFired?: boolean;
  recurrence?: RecurrenceRule;
  subtasks?: Subtask[];
}

export interface TaskDraft {
  title: string;
  description: string;
  dueDate: string | null;
  priority: Priority;
  categoryId: string;
  reminderAt: string | null;
  recurrence?: RecurrenceRule;
  subtasks?: Subtask[];
}

export interface FilterState {
  search: string;
  status: TaskStatusFilter;
  categoryId: string | 'all';
  priority: Priority | 'all';
  sortBy: SortField;
  sortDirection: SortDirection;
}

export interface AppSettings {
  theme: ThemeMode;
  notificationsEnabled: boolean;
}

export interface AppBackupPayload {
  version: number;
  exportedAt: string;
  tasks: Task[];
  categories: Category[];
  settings?: AppSettings;
}
