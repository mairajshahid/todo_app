import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  AppBackupPayload,
  AppSettings,
  Category,
  FilterState,
  NavView,
  Task,
  TaskDraft,
} from '../types/task';
import { DEFAULT_FILTER_STATE } from '../utils/constants';
import {
  computeTaskCounts,
  createNextRecurringTask,
  createTaskRecord,
  filterTasks,
  getDueReminders,
  groupTasksForHome,
  updateTaskRecord,
  type GroupedTasks,
} from '../utils/taskLogic';
import {
  buildBackupPayload,
  clearDraftInProgress,
  loadCategories,
  loadDraftInProgress,
  loadSettings,
  loadTasks,
  parseBackupJson,
  saveCategories,
  saveDraftInProgress,
  saveSettings,
  saveTasks,
  type PersistedDraftState,
} from '../services/storage';
import {
  getNotificationPermissionState,
  requestNotificationPermission,
  triggerLocalNotification,
  type NotificationPermissionState,
} from '../services/notifications';

interface UndoState {
  taskId: string;
  taskTitle: string;
  previousCompleted: boolean;
  previousCompletedAt: string | null;
  spawnedTaskId?: string | null;
}

interface TaskStoreContextValue {
  tasks: Task[];
  filteredTasks: Task[];
  groupedTasks: GroupedTasks;
  categories: Category[];
  settings: AppSettings;
  filter: FilterState;
  navView: NavView;
  counts: ReturnType<typeof computeTaskCounts>;
  undoState: UndoState | null;
  activeReminders: Task[];
  notificationPermission: NotificationPermissionState;
  recoveredDraft: PersistedDraftState | null;
  setNavView: (view: NavView) => void;
  setFilter: (updater: Partial<FilterState> | ((prev: FilterState) => FilterState)) => void;
  resetFilters: () => void;
  addTask: (draft: TaskDraft) => Task;
  updateTask: (id: string, draft: TaskDraft) => void;
  deleteTask: (id: string) => void;
  toggleTaskCompletion: (id: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  undoLastCompletion: () => void;
  dismissUndo: () => void;
  dismissReminder: (taskId: string) => void;
  sendTestReminder: () => void;
  requestNotifications: () => Promise<NotificationPermissionState>;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  addCategory: (name: string, color: string) => Category;
  deleteCategory: (id: string) => void;
  exportBackup: () => AppBackupPayload;
  importBackup: (jsonText: string) => { ok: true; count: number } | { ok: false; error: string };
  persistDraft: (state: PersistedDraftState) => void;
  clearPersistedDraft: () => void;
}

const TaskStoreContext = createContext<TaskStoreContextValue | null>(null);

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function TaskStoreProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [categories, setCategories] = useState<Category[]>(() => loadCategories());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [filter, setFilterState] = useState<FilterState>(DEFAULT_FILTER_STATE);
  const [navView, setNavView] = useState<NavView>('all');
  const [undoState, setUndoState] = useState<UndoState | null>(null);
  const [activeReminders, setActiveReminders] = useState<Task[]>([]);
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermissionState>(() => getNotificationPermissionState());
  const [recoveredDraft, setRecoveredDraft] = useState<PersistedDraftState | null>(() =>
    loadDraftInProgress()
  );

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    if (!settings.notificationsEnabled) return;

    const checkReminders = () => {
      const due = getDueReminders(tasks, new Date());
      if (due.length === 0) return;

      for (const task of due) {
        triggerLocalNotification(task);
      }

      setActiveReminders((prev) => {
        const existingIds = new Set(prev.map((t) => t.id));
        const next = [...prev];
        for (const t of due) {
          if (!existingIds.has(t.id)) next.push(t);
        }
        return next;
      });

      const dueIds = new Set(due.map((t) => t.id));
      setTasks((prev) =>
        prev.map((t) => (dueIds.has(t.id) ? { ...t, reminderFired: true } : t))
      );
    };

    checkReminders();
    const timer = window.setInterval(checkReminders, 15000);
    return () => window.clearInterval(timer);
  }, [tasks, settings.notificationsEnabled]);

  useEffect(() => {
    if (!undoState) return;
    const timer = window.setTimeout(() => setUndoState(null), 6000);
    return () => window.clearTimeout(timer);
  }, [undoState]);

  const setFilter = useCallback(
    (updater: Partial<FilterState> | ((prev: FilterState) => FilterState)) => {
      setFilterState((prev) =>
        typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
      );
    },
    []
  );

  const resetFilters = useCallback(() => {
    setFilterState(DEFAULT_FILTER_STATE);
  }, []);

  const addTask = useCallback((draft: TaskDraft): Task => {
    const newTask = createTaskRecord(draft, generateId('task'), new Date());
    setTasks((prev) => [newTask, ...prev]);
    clearDraftInProgress();
    setRecoveredDraft(null);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, draft: TaskDraft) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? updateTaskRecord(task, draft, new Date()) : task
      )
    );
    clearDraftInProgress();
    setRecoveredDraft(null);
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    setActiveReminders((prev) => prev.filter((task) => task.id !== id));
    setUndoState((prev) => (prev?.taskId === id ? null : prev));
  }, []);

  const toggleTaskCompletion = useCallback((id: string) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;
      const now = new Date();
      const nextCompleted = !target.isCompleted;
      const nextCompletedAt = nextCompleted ? now.toISOString() : null;

      let spawnedTask: Task | null = null;
      if (nextCompleted && target.recurrence && target.recurrence !== 'none') {
        spawnedTask = createNextRecurringTask(target, generateId('task'), now);
      }

      setUndoState({
        taskId: target.id,
        taskTitle: target.title,
        previousCompleted: target.isCompleted,
        previousCompletedAt: target.completedAt ?? null,
        spawnedTaskId: spawnedTask?.id ?? null,
      });

      if (nextCompleted) {
        setActiveReminders((r) => r.filter((item) => item.id !== id));
      }

      const updatedList = prev.map((t) =>
        t.id === id
          ? {
              ...t,
              isCompleted: nextCompleted,
              completedAt: nextCompletedAt,
              updatedAt: now.toISOString(),
            }
          : t
      );

      return spawnedTask ? [spawnedTask, ...updatedList] : updatedList;
    });
  }, []);

  const toggleSubtask = useCallback((taskId: string, subtaskId: string) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId || !task.subtasks) return task;
        return {
          ...task,
          updatedAt: new Date().toISOString(),
          subtasks: task.subtasks.map((sub) =>
            sub.id === subtaskId ? { ...sub, isCompleted: !sub.isCompleted } : sub
          ),
        };
      })
    );
  }, []);

  const undoLastCompletion = useCallback(() => {
    if (!undoState) return;
    const { taskId, previousCompleted, previousCompletedAt, spawnedTaskId } = undoState;
    setTasks((prev) =>
      prev
        .filter((t) => (spawnedTaskId ? t.id !== spawnedTaskId : true))
        .map((t) =>
          t.id === taskId
            ? {
                ...t,
                isCompleted: previousCompleted,
                completedAt: previousCompletedAt,
                updatedAt: new Date().toISOString(),
              }
            : t
        )
    );
    setUndoState(null);
  }, [undoState]);

  const dismissUndo = useCallback(() => {
    setUndoState(null);
  }, []);

  const dismissReminder = useCallback((taskId: string) => {
    setActiveReminders((prev) => prev.filter((t) => t.id !== taskId));
  }, []);

  const requestNotifications = useCallback(async () => {
    const result = await requestNotificationPermission();
    setNotificationPermission(result);
    return result;
  }, []);

  const sendTestReminder = useCallback(() => {
    const sampleTask: Task = {
      id: `test-${Date.now()}`,
      title: 'Upcoming task reminder test',
      description: 'Local notifications and in-app alerts are working.',
      dueDate: new Date().toISOString(),
      priority: 'medium',
      categoryId: categories[0]?.id ?? 'cat-study',
      isCompleted: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reminderAt: new Date().toISOString(),
      recurrence: 'none',
      subtasks: [],
    };
    triggerLocalNotification(sampleTask);
    setActiveReminders((prev) => [sampleTask, ...prev.slice(0, 2)]);
  }, [categories]);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setTheme = useCallback((theme: 'light' | 'dark') => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const setNotificationsEnabled = useCallback((enabled: boolean) => {
    setSettings((prev) => ({ ...prev, notificationsEnabled: enabled }));
  }, []);

  const addCategory = useCallback((name: string, color: string): Category => {
    const newCat: Category = {
      id: generateId('cat'),
      name: name.trim(),
      color,
    };
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  }, []);

  const deleteCategory = useCallback(
    (id: string) => {
      if (categories.length <= 1) return;
      const fallbackId = categories.find((c) => c.id !== id)?.id ?? 'cat-personal';
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setTasks((prev) =>
        prev.map((t) => (t.categoryId === id ? { ...t, categoryId: fallbackId } : t))
      );
      setFilterState((prev) =>
        prev.categoryId === id ? { ...prev, categoryId: 'all' } : prev
      );
    },
    [categories]
  );

  const exportBackup = useCallback(() => {
    return buildBackupPayload(tasks, categories, settings, new Date());
  }, [tasks, categories, settings]);

  const importBackup = useCallback((jsonText: string) => {
    const parsed = parseBackupJson(jsonText);
    if (!parsed.ok) return parsed;
    setTasks(parsed.payload.tasks);
    setCategories(parsed.payload.categories);
    if (parsed.payload.settings) {
      setSettings(parsed.payload.settings);
    }
    return { ok: true as const, count: parsed.payload.tasks.length };
  }, []);

  const persistDraft = useCallback((state: PersistedDraftState) => {
    saveDraftInProgress(state);
    setRecoveredDraft(state);
  }, []);

  const clearPersistedDraft = useCallback(() => {
    clearDraftInProgress();
    setRecoveredDraft(null);
  }, []);

  const filteredTasks = useMemo(
    () => filterTasks(tasks, filter, navView, new Date()),
    [tasks, filter, navView]
  );

  const groupedTasks = useMemo(
    () => groupTasksForHome(filteredTasks, new Date()),
    [filteredTasks]
  );

  const counts = useMemo(() => computeTaskCounts(tasks, new Date()), [tasks]);

  const value = useMemo<TaskStoreContextValue>(
    () => ({
      tasks,
      filteredTasks,
      groupedTasks,
      categories,
      settings,
      filter,
      navView,
      counts,
      undoState,
      activeReminders,
      notificationPermission,
      recoveredDraft,
      setNavView,
      setFilter,
      resetFilters,
      addTask,
      updateTask,
      deleteTask,
      toggleTaskCompletion,
      toggleSubtask,
      undoLastCompletion,
      dismissUndo,
      dismissReminder,
      sendTestReminder,
      requestNotifications,
      toggleTheme,
      setTheme,
      setNotificationsEnabled,
      addCategory,
      deleteCategory,
      exportBackup,
      importBackup,
      persistDraft,
      clearPersistedDraft,
    }),
    [
      tasks,
      filteredTasks,
      groupedTasks,
      categories,
      settings,
      filter,
      navView,
      counts,
      undoState,
      activeReminders,
      notificationPermission,
      recoveredDraft,
      setFilter,
      resetFilters,
      addTask,
      updateTask,
      deleteTask,
      toggleTaskCompletion,
      toggleSubtask,
      undoLastCompletion,
      dismissUndo,
      dismissReminder,
      sendTestReminder,
      requestNotifications,
      toggleTheme,
      setTheme,
      setNotificationsEnabled,
      addCategory,
      deleteCategory,
      exportBackup,
      importBackup,
      persistDraft,
      clearPersistedDraft,
    ]
  );

  return (
    <TaskStoreContext.Provider value={value}>
      {children}
    </TaskStoreContext.Provider>
  );
}

export function useTaskStore(): TaskStoreContextValue {
  const ctx = useContext(TaskStoreContext);
  if (!ctx) {
    throw new Error('useTaskStore must be used inside TaskStoreProvider');
  }
  return ctx;
}
