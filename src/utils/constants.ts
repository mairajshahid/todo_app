import type { AppSettings, Category, FilterState, Priority, Task } from '../types/task';

export const STORAGE_KEYS = {
  TASKS: 'taskline_tasks_v1',
  CATEGORIES: 'taskline_categories_v1',
  SETTINGS: 'taskline_settings_v1',
  SEEDED: 'taskline_seeded_v1',
} as const;

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-study', name: 'Study', color: '#4F46E5' },
  { id: 'cat-work', name: 'Work', color: '#0284C7' },
  { id: 'cat-personal', name: 'Personal', color: '#0D9488' },
  { id: 'cat-health', name: 'Health', color: '#16A34A' },
];

export const PRIORITY_WEIGHT: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const RECURRENCE_LABELS = {
  none: 'One-time',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
} as const;

export const DEFAULT_FILTER_STATE: FilterState = {
  search: '',
  status: 'all',
  categoryId: 'all',
  priority: 'all',
  sortBy: 'dueDate',
  sortDirection: 'asc',
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  notificationsEnabled: true,
};

export function createSeedTasks(now = new Date()): Task[] {
  const todayIso = toLocalDateTimeInput(now, 17, 0);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = toLocalDateTimeInput(tomorrow, 10, 30);

  const inThreeDays = new Date(now);
  inThreeDays.setDate(inThreeDays.getDate() + 3);
  const inThreeDaysIso = toLocalDateTimeInput(inThreeDays, 14, 0);

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayIso = toLocalDateTimeInput(yesterday, 18, 0);

  const created = now.toISOString();

  return [
    {
      id: 'task-seed-1',
      title: 'Finalize Mobile App Project Architecture Diagram',
      description: 'Export clean layered diagram covering Presentation, State, Data, and Services layers.',
      dueDate: todayIso,
      priority: 'high',
      categoryId: 'cat-study',
      isCompleted: false,
      completedAt: null,
      createdAt: created,
      updatedAt: created,
      reminderAt: toLocalDateTimeInput(now, 16, 30),
      recurrence: 'none',
      subtasks: [
        { id: 'sub-seed-1', title: 'Sketch component hierarchy', isCompleted: true },
        { id: 'sub-seed-2', title: 'Document local storage schema', isCompleted: false },
      ],
    },
    {
      id: 'task-seed-2',
      title: 'Review Algorithms & Data Structures Lecture Notes',
      description: 'Focus on graph traversal time complexity and dynamic programming examples.',
      dueDate: todayIso,
      priority: 'medium',
      categoryId: 'cat-study',
      isCompleted: false,
      completedAt: null,
      createdAt: created,
      updatedAt: created,
      reminderAt: null,
      recurrence: 'weekly',
      subtasks: [],
    },
    {
      id: 'task-seed-3',
      title: 'Prepare Weekly Sprint Demo Checklist',
      description: 'Verify offline storage persistence, theme toggle, and JSON backup export.',
      dueDate: tomorrowIso,
      priority: 'high',
      categoryId: 'cat-work',
      isCompleted: false,
      completedAt: null,
      createdAt: created,
      updatedAt: created,
      reminderAt: toLocalDateTimeInput(tomorrow, 9, 30),
      recurrence: 'weekly',
      subtasks: [],
    },
    {
      id: 'task-seed-4',
      title: 'Evening 5K Run & Mobility Stretch',
      description: 'Keep pace steady around campus track.',
      dueDate: inThreeDaysIso,
      priority: 'low',
      categoryId: 'cat-health',
      isCompleted: false,
      completedAt: null,
      createdAt: created,
      updatedAt: created,
      reminderAt: null,
      recurrence: 'daily',
      subtasks: [],
    },
    {
      id: 'task-seed-5',
      title: 'Submit Semester Project Proposal PDF',
      description: 'Uploaded final 7-page proposal document to course portal.',
      dueDate: yesterdayIso,
      priority: 'medium',
      categoryId: 'cat-study',
      isCompleted: true,
      completedAt: yesterday.toISOString(),
      createdAt: created,
      updatedAt: created,
      reminderAt: null,
      recurrence: 'none',
      subtasks: [],
    },
  ];
}

function toLocalDateTimeInput(date: Date, hour: number, minute: number): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return `${year}-${month}-${day}T${hh}:${mm}`;
}
