import type { Task } from '../types/task';
import { parseDateSafe } from './dateHelpers';
import { toLocalDateKey } from './analyticsLogic';

export interface CalendarDayCell {
  date: Date;
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  tasks: Task[];
}

export function buildMonthCalendarGrid(
  year: number,
  monthIndex: number,
  tasks: Task[],
  now = new Date()
): CalendarDayCell[] {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startWeekday = firstOfMonth.getDay(); // 0 = Sun
  const gridStart = new Date(year, monthIndex, 1 - startWeekday);
  const todayKey = toLocalDateKey(now);

  const tasksByDate = new Map<string, Task[]>();
  for (const task of tasks) {
    const parsed = parseDateSafe(task.dueDate);
    if (!parsed) continue;
    const key = toLocalDateKey(parsed);
    const list = tasksByDate.get(key) ?? [];
    list.push(task);
    tasksByDate.set(key, list);
  }

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 42; i += 1) {
    const cellDate = new Date(gridStart);
    cellDate.setDate(gridStart.getDate() + i);
    const key = toLocalDateKey(cellDate);
    cells.push({
      date: cellDate,
      dateKey: key,
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex,
      isToday: key === todayKey,
      tasks: tasksByDate.get(key) ?? [],
    });
  }

  return cells;
}
