import { CheckSquare, Plus } from 'lucide-react';

interface EmptyStateProps {
  hasFilters: boolean;
  onAddTask: () => void;
  onResetFilters: () => void;
}

export function EmptyState({
  hasFilters,
  onAddTask,
  onResetFilters,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        <CheckSquare className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
        {hasFilters ? 'No tasks match your filters' : 'No tasks here yet'}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-slate-500 dark:text-slate-400">
        {hasFilters
          ? 'Try adjusting your search keywords, category, or priority filters.'
          : 'Capture a task with a due date, priority, and optional reminder in seconds.'}
      </p>
      <div className="mt-5 flex items-center gap-3">
        {hasFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            Reset filters
          </button>
        ) : (
          <button
            type="button"
            onClick={onAddTask}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add First Task</span>
          </button>
        )}
      </div>
    </div>
  );
}
