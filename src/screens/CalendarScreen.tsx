import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { TaskItem } from '../components/TaskItem';
import { useTaskStore } from '../store/useTaskStore';
import type { Task } from '../types/task';
import { toLocalDateKey } from '../utils/analyticsLogic';
import { buildMonthCalendarGrid } from '../utils/calendarHelpers';

interface CalendarScreenProps {
  onAddTaskForDate: (dateIso: string) => void;
  onEditTask: (task: Task) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function CalendarScreen({
  onAddTaskForDate,
  onEditTask,
}: CalendarScreenProps) {
  const { tasks, categories, toggleTaskCompletion, toggleSubtask, deleteTask } =
    useTaskStore();

  const now = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(() => toLocalDateKey(now));

  const categoryMap = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat])),
    [categories]
  );

  const cells = useMemo(
    () => buildMonthCalendarGrid(viewYear, viewMonth, tasks, now),
    [viewYear, viewMonth, tasks, now]
  );

  const selectedCell = useMemo(
    () => cells.find((c) => c.dateKey === selectedDateKey) ?? cells.find((c) => c.isToday) ?? cells[0],
    [cells, selectedDateKey]
  );

  const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(toLocalDateKey(now));
  };

  const selectedDateLabel = selectedCell.date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const handleAddForSelectedDay = () => {
    onAddTaskForDate(`${selectedCell.dateKey}T17:00`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Schedule and inspect tasks by due date.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddForSelectedDay}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add for {selectedCell.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
        </button>
      </div>

      <section
        aria-label="Monthly calendar"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {monthTitle}
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToday}
              className="min-h-[36px] rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70 text-center text-xs font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800/80">
          {cells.map((cell) => {
            const isSelected = cell.dateKey === selectedCell.dateKey;
            const activeCount = cell.tasks.filter((t) => !t.isCompleted).length;
            const totalCount = cell.tasks.length;

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => setSelectedDateKey(cell.dateKey)}
                aria-pressed={isSelected}
                aria-label={`${cell.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}, ${totalCount} ${totalCount === 1 ? 'task' : 'tasks'}`}
                className={`flex min-h-[60px] flex-col items-start justify-between p-1.5 text-left transition-colors sm:min-h-[84px] sm:p-2 ${
                  isSelected
                    ? 'bg-indigo-50/80 dark:bg-indigo-950/40'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs tabular-nums ${
                    cell.isToday
                      ? 'bg-indigo-600 font-semibold text-white'
                      : cell.inCurrentMonth
                        ? 'font-medium text-slate-800 dark:text-slate-200'
                        : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  {cell.dayNumber}
                </span>

                {totalCount > 0 && (
                  <div className="w-full space-y-0.5 pt-1">
                    <span className="block font-mono text-[10px] tabular-nums text-slate-600 dark:text-slate-300 sm:hidden">
                      {totalCount}t
                    </span>
                    <div className="hidden sm:block space-y-0.5">
                      {cell.tasks.slice(0, 2).map((task) => (
                        <p
                          key={task.id}
                          className={`truncate text-[11px] leading-tight ${
                            task.isCompleted
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'font-medium text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {task.title}
                        </p>
                      ))}
                      {totalCount > 2 && (
                        <p className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400">
                          +{totalCount - 2} more ({activeCount} active)
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Selected day tasks" className="space-y-3">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {selectedDateLabel}
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {selectedCell.tasks.length} {selectedCell.tasks.length === 1 ? 'task' : 'tasks'}
          </span>
        </div>

        {selectedCell.tasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-white px-6 py-8 text-center dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No tasks scheduled for {selectedDateLabel}.
            </p>
            <button
              type="button"
              onClick={handleAddForSelectedDay}
              className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Schedule a task</span>
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800/80">
            {selectedCell.tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                category={categoryMap.get(task.categoryId)}
                onToggle={toggleTaskCompletion}
                onToggleSubtask={toggleSubtask}
                onEdit={onEditTask}
                onDelete={deleteTask}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
