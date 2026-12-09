import { useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  ChevronRight,
  Pencil,
  Repeat,
  Trash2,
} from 'lucide-react';
import type { Category, Task } from '../types/task';
import { PRIORITY_LABELS, RECURRENCE_LABELS } from '../utils/constants';
import { formatDueDateLabel, isOverdue } from '../utils/dateHelpers';

interface TaskItemProps {
  task: Task;
  category?: Category;
  onToggle: (id: string) => void;
  onToggleSubtask?: (taskId: string, subtaskId: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({
  task,
  category,
  onToggle,
  onToggleSubtask,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const [subtasksExpanded, setSubtasksExpanded] = useState(false);

  const overdue = isOverdue(task.dueDate, task.isCompleted);
  const dueLabel = formatDueDateLabel(task.dueDate);
  const subtasks = task.subtasks ?? [];
  const completedSubtasks = subtasks.filter((s) => s.isCompleted).length;
  const recurrence = task.recurrence ?? 'none';

  const priorityTextClass =
    task.priority === 'high'
      ? 'text-red-600 dark:text-red-400 font-medium'
      : task.priority === 'medium'
        ? 'text-amber-600 dark:text-amber-400 font-medium'
        : 'text-slate-500 dark:text-slate-400';

  return (
    <div className="group px-3 py-3 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 sm:px-4">
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => onToggle(task.id)}
          aria-label={
            task.isCompleted
              ? `Mark '${task.title}' as incomplete`
              : `Mark '${task.title}' as complete`
          }
          aria-pressed={task.isCompleted}
          className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
              task.isCompleted
                ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                : 'border-slate-300 bg-white group-hover:border-indigo-500 dark:border-slate-600 dark:bg-slate-900 dark:group-hover:border-indigo-400'
            }`}
          >
            {task.isCompleted && (
              <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            )}
          </span>
        </button>

        <div className="min-w-0 flex-1 py-1.5">
          <div className="flex items-start justify-between gap-3">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="min-w-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 rounded-sm"
            >
              <p
                className={`break-words text-sm font-medium leading-snug ${
                  task.isCompleted
                    ? 'text-slate-400 line-through dark:text-slate-500'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {task.title}
              </p>
              {task.description && (
                <p
                  className={`mt-1 line-clamp-2 break-words text-xs leading-relaxed ${
                    task.isCompleted
                      ? 'text-slate-400 dark:text-slate-600'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {task.description}
                </p>
              )}
            </button>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            {category && (
              <>
                <span
                  className="font-medium"
                  style={{ color: task.isCompleted ? undefined : category.color }}
                >
                  {category.name}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}

            <span
              className={`font-mono text-[11px] tabular-nums ${
                overdue
                  ? 'font-medium text-red-600 dark:text-red-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {overdue ? `Overdue (${dueLabel})` : dueLabel}
            </span>

            <span aria-hidden="true">·</span>
            <span
              className={
                task.isCompleted
                  ? 'text-slate-400 dark:text-slate-500'
                  : priorityTextClass
              }
            >
              {PRIORITY_LABELS[task.priority]} priority
            </span>

            {recurrence !== 'none' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                  <Repeat className="h-3 w-3" aria-hidden="true" />
                  <span>{RECURRENCE_LABELS[recurrence]}</span>
                </span>
              </>
            )}

            {task.reminderAt && !task.isCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-indigo-600 dark:text-indigo-400">
                  <Bell className="h-3 w-3" aria-hidden="true" />
                  <span>Reminder set</span>
                </span>
              </>
            )}

            {subtasks.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setSubtasksExpanded((prev) => !prev)}
                  aria-expanded={subtasksExpanded}
                  aria-label={`${subtasksExpanded ? 'Hide' : 'Show'} subtasks for '${task.title}' (${completedSubtasks} of ${subtasks.length} completed)`}
                  className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums font-medium text-slate-700 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
                >
                  {subtasksExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {completedSubtasks}/{subtasks.length} steps
                  </span>
                </button>
              </>
            )}
          </div>

          {subtasks.length > 0 && subtasksExpanded && (
            <ul className="mt-2.5 space-y-1 border-t border-slate-100 pt-2 dark:border-slate-800/80">
              {subtasks.map((sub) => (
                <li key={sub.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleSubtask?.(task.id, sub.id)}
                    aria-label={
                      sub.isCompleted
                        ? `Mark subtask '${sub.title}' as incomplete`
                        : `Mark subtask '${sub.title}' as complete`
                    }
                    aria-pressed={sub.isCompleted}
                    className="flex min-h-[36px] flex-1 items-center gap-2.5 rounded-md px-1.5 text-left hover:bg-slate-100/80 dark:hover:bg-slate-800/60"
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                        sub.isCompleted
                          ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                          : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                      }`}
                    >
                      {sub.isCompleted && (
                        <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                      )}
                    </span>
                    <span
                      className={`text-xs ${
                        sub.isCompleted
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {sub.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5 pt-0.5">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit '${task.title}'`}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete '${task.title}'`}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:text-slate-500 dark:hover:bg-red-950/40 dark:hover:text-red-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
