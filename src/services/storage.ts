import type {
  AppBackupPayload,
  AppSettings,
  Category,
  Task,
  TaskDraft,
} from '../types/task';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  STORAGE_KEYS,
  createSeedTasks,
} from '../utils/constants';

export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const DRAFT_KEY = 'taskline_editing_draft_v1';

function getDefaultStorage(): StorageAdapter {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  const memory = new Map<string, string>();
  return {
    getItem: (k) => memory.get(k) ?? null,
    setItem: (k, v) => memory.set(k, v),
    removeItem: (k) => memory.delete(k),
  };
}

export function loadTasks(storage: StorageAdapter = getDefaultStorage()): Task[] {
  try {
    const raw = storage.getItem(STORAGE_KEYS.TASKS);
    const seeded = storage.getItem(STORAGE_KEYS.SEEDED);
    if (!raw) {
      if (!seeded) {
        const seed = createSeedTasks();
        storage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(seed));
        storage.setItem(STORAGE_KEYS.SEEDED, '1');
        return seed;
      }
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTasks(
  tasks: Task[],
  storage: StorageAdapter = getDefaultStorage()
): void {
  storage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  storage.setItem(STORAGE_KEYS.SEEDED, '1');
}

export function loadCategories(
  storage: StorageAdapter = getDefaultStorage()
): Category[] {
  try {
    const raw = storage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!raw) {
      storage.setItem(
        STORAGE_KEYS.CATEGORIES,
        JSON.stringify(DEFAULT_CATEGORIES)
      );
      return DEFAULT_CATEGORIES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

export function saveCategories(
  categories: Category[],
  storage: StorageAdapter = getDefaultStorage()
): void {
  storage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
}

export function loadSettings(
  storage: StorageAdapter = getDefaultStorage()
): AppSettings {
  try {
    const raw = storage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      theme: parsed?.theme === 'dark' ? 'dark' : 'light',
      notificationsEnabled:
        typeof parsed?.notificationsEnabled === 'boolean'
          ? parsed.notificationsEnabled
          : true,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(
  settings: AppSettings,
  storage: StorageAdapter = getDefaultStorage()
): void {
  storage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

export interface PersistedDraftState {
  editingTaskId: string | null;
  draft: TaskDraft;
}

export function saveDraftInProgress(
  state: PersistedDraftState,
  storage: StorageAdapter = getDefaultStorage()
): void {
  storage.setItem(DRAFT_KEY, JSON.stringify(state));
}

export function loadDraftInProgress(
  storage: StorageAdapter = getDefaultStorage()
): PersistedDraftState | null {
  try {
    const raw = storage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.draft) return null;
    return parsed as PersistedDraftState;
  } catch {
    return null;
  }
}

export function clearDraftInProgress(
  storage: StorageAdapter = getDefaultStorage()
): void {
  storage.removeItem(DRAFT_KEY);
}

export function buildBackupPayload(
  tasks: Task[],
  categories: Category[],
  settings: AppSettings,
  now = new Date()
): AppBackupPayload {
  return {
    version: 1,
    exportedAt: now.toISOString(),
    tasks,
    categories,
    settings,
  };
}

export function parseBackupJson(jsonText: string): {
  ok: true;
  payload: AppBackupPayload;
} | {
  ok: false;
  error: string;
} {
  try {
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Backup file must contain a JSON object.' };
    }
    if (!Array.isArray(parsed.tasks)) {
      return { ok: false, error: 'Backup file is missing a valid tasks array.' };
    }

    const validTasks: Task[] = [];
    for (const item of parsed.tasks) {
      if (
        !item ||
        typeof item !== 'object' ||
        typeof item.id !== 'string' ||
        typeof item.title !== 'string' ||
        !item.title.trim()
      ) {
        return {
          ok: false,
          error: 'One or more tasks in the backup file are malformed.',
        };
      }
      validTasks.push({
        id: item.id,
        title: item.title.trim(),
        description: typeof item.description === 'string' ? item.description : '',
        dueDate: typeof item.dueDate === 'string' ? item.dueDate : null,
        priority:
          item.priority === 'high' ||
          item.priority === 'medium' ||
          item.priority === 'low'
            ? item.priority
            : 'medium',
        categoryId:
          typeof item.categoryId === 'string' ? item.categoryId : 'cat-personal',
        isCompleted: Boolean(item.isCompleted),
        completedAt:
          typeof item.completedAt === 'string' ? item.completedAt : null,
        createdAt:
          typeof item.createdAt === 'string'
            ? item.createdAt
            : new Date().toISOString(),
        updatedAt:
          typeof item.updatedAt === 'string'
            ? item.updatedAt
            : new Date().toISOString(),
        reminderAt: typeof item.reminderAt === 'string' ? item.reminderAt : null,
        reminderFired: Boolean(item.reminderFired),
        recurrence:
          item.recurrence === 'daily' ||
          item.recurrence === 'weekly' ||
          item.recurrence === 'monthly'
            ? item.recurrence
            : 'none',
        subtasks: Array.isArray(item.subtasks)
          ? item.subtasks
              .filter(
                (s: unknown): s is { id: string; title: string; isCompleted: boolean } =>
                  Boolean(s) &&
                  typeof s === 'object' &&
                  typeof (s as { id: string }).id === 'string' &&
                  typeof (s as { title: string }).title === 'string'
              )
              .map((s: { id: string; title: string; isCompleted: boolean }) => ({
                id: s.id,
                title: s.title,
                isCompleted: Boolean(s.isCompleted),
              }))
          : [],
      });
    }

    const validCategories: Category[] = Array.isArray(parsed.categories)
      ? parsed.categories.filter(
          (c: unknown): c is Category =>
            Boolean(c) &&
            typeof c === 'object' &&
            typeof (c as Category).id === 'string' &&
            typeof (c as Category).name === 'string' &&
            typeof (c as Category).color === 'string'
        )
      : DEFAULT_CATEGORIES;

    return {
      ok: true,
      payload: {
        version: typeof parsed.version === 'number' ? parsed.version : 1,
        exportedAt:
          typeof parsed.exportedAt === 'string'
            ? parsed.exportedAt
            : new Date().toISOString(),
        tasks: validTasks,
        categories: validCategories.length > 0 ? validCategories : DEFAULT_CATEGORIES,
        settings:
          parsed.settings && typeof parsed.settings === 'object'
            ? {
                theme: parsed.settings.theme === 'dark' ? 'dark' : 'light',
                notificationsEnabled:
                  typeof parsed.settings.notificationsEnabled === 'boolean'
                    ? parsed.settings.notificationsEnabled
                    : true,
              }
            : undefined,
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON backup file.' };
  }
}
