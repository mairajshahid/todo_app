import { BellRing, Check, X } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import { formatDueDateLabel } from '../utils/dateHelpers';

export function ReminderBanner() {
  const { activeReminders, dismissReminder, toggleTaskCompletion } = useTaskStore();

  if (activeReminders.length === 0) return null;

  return (
    <div className="space-y-2 mb-5" role="region" aria-label="Task reminders">
      {activeReminders.map((task) => (
        <div
          key={task.id}
          className="flex items-start justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 text-sm dark:border-indigo-900 dark:bg-indigo-950/40"
        >
          <div className="flex min-w-0 items-start gap-3 pt-1">
            <BellRing
              className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-900 dark:text-slate-100">
                Reminder: {task.title}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {task.dueDate ? `Due ${formatDueDateLabel(task.dueDate)}` : task.description || 'Scheduled now'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!task.id.startsWith('test-') && (
              <button
                type="button"
                onClick={() => toggleTaskCompletion(task.id)}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-indigo-600 px-3 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Done</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => dismissReminder(task.id)}
              aria-label={`Dismiss reminder for '${task.title}'`}
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:bg-indigo-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-indigo-900/50 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
