import { Plus, RotateCcw, X } from 'lucide-react';
import { useMemo } from 'react';
import { EmptyState } from '../components/EmptyState';
import { FilterBar } from '../components/FilterBar';
import { ReminderBanner } from '../components/ReminderBanner';
import { TaskItem } from '../components/TaskItem';
import { useTaskStore } from '../store/useTaskStore';
import type { NavView, Task } from '../types/task';

interface HomeScreenProps {
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onResumeDraft: () => void;
}

export function HomeScreen({
  onAddTask,
  onEditTask,
  onResumeDraft,
}: HomeScreenProps) {
  const {
    navView,
    filter,
    filteredTasks,
    groupedTasks,
    categories,
    toggleTaskCompletion,
    toggleSubtask,
    deleteTask,
    resetFilters,
    recoveredDraft,
    clearPersistedDraft,
  } = useTaskStore();

  const categoryMap = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat])),
    [categories]
  );

  const selectedCategory =
    filter.categoryId !== 'all' ? categoryMap.get(filter.categoryId) : undefined;

  const headingByView: Record<NavView, string> = {
    all: 'All Tasks',
    today: 'Today',
    upcoming: 'Upcoming',
    completed: 'Completed',
    calendar: 'Calendar',
    analytics: 'Analytics',
    settings: 'Settings',
  };

  const pageTitle = selectedCategory
    ? `${selectedCategory.name} Tasks`
    : headingByView[navView];

  const hasFilters =
    filter.search.trim() !== '' ||
    filter.status !== 'all' ||
    filter.categoryId !== 'all' ||
    filter.priority !== 'all';

  const renderGroup = (title: string, items: Task[]) => {
    if (items.length === 0) return null;
    return (
      <section aria-label={title} className="space-y-2.5">
        <div className="flex items-baseline justify-between px-1">
          <h2 className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
            {title}
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
            {items.length}
          </span>
        </div>
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800/80">
          {items.map((task) => (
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
      </section>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">{filteredTasks.length}</span>{' '}
            {filteredTasks.length === 1 ? 'task' : 'tasks'} shown · Stored locally on device
          </p>
        </div>

        <button
          type="button"
          onClick={onAddTask}
          className="hidden lg:inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Task</span>
        </button>
      </div>

      {recoveredDraft && (
        <div
          role="region"
          aria-label="Unsaved task draft recovered"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm dark:border-amber-900/70 dark:bg-amber-950/30"
        >
          <span className="text-slate-800 dark:text-slate-200">
            Unsaved draft found:{' '}
            <span className="font-medium">
              {recoveredDraft.draft.title || 'Untitled task'}
            </span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onResumeDraft}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-amber-600 px-3 text-xs font-medium text-white hover:bg-amber-700 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Resume editing</span>
            </button>
            <button
              type="button"
              onClick={clearPersistedDraft}
              aria-label="Discard recovered draft"
              className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-slate-500 hover:bg-amber-100 dark:text-slate-400 dark:hover:bg-amber-900/40"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <ReminderBanner />

      <FilterBar />

      {filteredTasks.length === 0 ? (
        <EmptyState
          hasFilters={hasFilters}
          onAddTask={onAddTask}
          onResetFilters={resetFilters}
        />
      ) : navView === 'all' ? (
        <div className="space-y-6">
          {renderGroup('Today', groupedTasks.today)}
          {renderGroup('Upcoming', groupedTasks.upcoming)}
          {renderGroup('Completed', groupedTasks.completed)}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800/80">
          {filteredTasks.map((task) => (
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
    </div>
  );
}
