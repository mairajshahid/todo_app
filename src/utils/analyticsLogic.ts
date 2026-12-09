import type { Category, Priority, Task } from '../types/task';
import { isOverdue, parseDateSafe, startOfDay } from './dateHelpers';

export interface DailyCompletionPoint {
  dateKey: string;
  label: string;
  count: number;
}

export interface CategoryBreakdownItem {
  category: Category;
  total: number;
  completed: number;
  active: number;
}

export interface AnalyticsSummary {
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  overdueTasks: number;
  completionRate: number;
  currentStreakDays: number;
  bestStreakDays: number;
  last7Days: DailyCompletionPoint[];
  byCategory: CategoryBreakdownItem[];
  byPriority: Record<Priority, number>;
}

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeAnalyticsSummary(
  tasks: Task[],
  categories: Category[],
  now = new Date()
): AnalyticsSummary {
  const totalTasks = tasks.length;
  let completedTasks = 0;
  let activeTasks = 0;
  let overdueTasks = 0;

  const byPriority: Record<Priority, number> = {
    high: 0,
    medium: 0,
    low: 0,
  };

  const completionDaysSet = new Set<string>();
  const completionCountsByDay = new Map<string, number>();

  for (const task of tasks) {
    if (task.isCompleted) {
      completedTasks += 1;
      const completedDate =
        parseDateSafe(task.completedAt) ?? parseDateSafe(task.updatedAt);
      if (completedDate) {
        const key = toLocalDateKey(completedDate);
        completionDaysSet.add(key);
        completionCountsByDay.set(key, (completionCountsByDay.get(key) ?? 0) + 1);
      }
    } else {
      activeTasks += 1;
      if (isOverdue(task.dueDate, false, now)) {
        overdueTasks += 1;
      }
    }

    byPriority[task.priority] += 1;
  }

  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  // Current streak: consecutive days ending today or yesterday
  const todayStart = startOfDay(now);
  const todayKey = toLocalDateKey(todayStart);
  const yesterday = new Date(todayStart);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);

  let currentStreakDays = 0;
  let cursor: Date | null = null;
  if (completionDaysSet.has(todayKey)) {
    cursor = new Date(todayStart);
  } else if (completionDaysSet.has(yesterdayKey)) {
    cursor = new Date(yesterday);
  }

  while (cursor && completionDaysSet.has(toLocalDateKey(cursor))) {
    currentStreakDays += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Best streak across all recorded completion dates
  const sortedKeys = Array.from(completionDaysSet).sort();
  let bestStreakDays = 0;
  let run = 0;
  let prevDayMs: number | null = null;

  for (const key of sortedKeys) {
    const [y, m, d] = key.split('-').map(Number);
    const dayMs = new Date(y, m - 1, d).getTime();
    if (prevDayMs !== null && dayMs - prevDayMs === 86400000) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > bestStreakDays) {
      bestStreakDays = run;
    }
    prevDayMs = dayMs;
  }

  // Last 7 days bar series
  const last7Days: DailyCompletionPoint[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(todayStart);
    day.setDate(day.getDate() - offset);
    const key = toLocalDateKey(day);
    last7Days.push({
      dateKey: key,
      label: day.toLocaleDateString('en-US', { weekday: 'short' }),
      count: completionCountsByDay.get(key) ?? 0,
    });
  }

  const byCategory: CategoryBreakdownItem[] = categories.map((category) => {
    const catTasks = tasks.filter((t) => t.categoryId === category.id);
    const completed = catTasks.filter((t) => t.isCompleted).length;
    return {
      category,
      total: catTasks.length,
      completed,
      active: catTasks.length - completed,
    };
  });

  return {
    totalTasks,
    completedTasks,
    activeTasks,
    overdueTasks,
    completionRate,
    currentStreakDays,
    bestStreakDays,
    last7Days,
    byCategory,
    byPriority,
  };
}
