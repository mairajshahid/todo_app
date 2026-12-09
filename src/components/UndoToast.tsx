import { RotateCcw, X } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';

export function UndoToast() {
  const { undoState, undoLastCompletion, dismissUndo } = useTaskStore();

  if (!undoState) return null;

  const actionLabel = undoState.previousCompleted
    ? 'Marked incomplete'
    : 'Task completed';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-18 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-white shadow-lg dark:border-slate-700 dark:bg-slate-800 lg:bottom-6"
    >
      <span className="truncate">
        {actionLabel}: <span className="font-medium">{undoState.taskTitle}</span>
      </span>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={undoLastCompletion}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-indigo-300 hover:bg-slate-800 dark:hover:bg-slate-700 whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Undo</span>
        </button>
        <button
          type="button"
          onClick={dismissUndo}
          aria-label="Dismiss notification"
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
