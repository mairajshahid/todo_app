import { ArrowUpDown, Search, X } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import type { Priority, SortField, TaskStatusFilter } from '../types/task';

export function FilterBar() {
  const { filter, setFilter, resetFilters, categories, navView } = useTaskStore();

  const statusOptions: Array<{ value: TaskStatusFilter; label: string }> = [
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'completed', label: 'Completed' },
  ];

  const hasActiveFilters =
    filter.search.trim() !== '' ||
    filter.status !== 'all' ||
    filter.categoryId !== 'all' ||
    filter.priority !== 'all';

  return (
    <section
      aria-label="Search and filter tasks"
      className="space-y-3 border-b border-slate-200 pb-4 dark:border-slate-800"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="task-search-input" className="sr-only">
            Search tasks by keyword
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="task-search-input"
            type="search"
            value={filter.search}
            onChange={(e) => setFilter({ search: e.target.value })}
            placeholder="Search tasks by title or notes..."
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {filter.search && (
            <button
              type="button"
              onClick={() => setFilter({ search: '' })}
              aria-label="Clear search query"
              className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="task-sort-field" className="sr-only">
            Sort tasks by
          </label>
          <select
            id="task-sort-field"
            value={filter.sortBy}
            onChange={(e) => setFilter({ sortBy: e.target.value as SortField })}
            className="h-11 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="status">Sort: Status</option>
            <option value="createdAt">Sort: Created</option>
          </select>

          <button
            type="button"
            onClick={() =>
              setFilter((prev) => ({
                ...prev,
                sortDirection: prev.sortDirection === 'asc' ? 'desc' : 'asc',
              }))
            }
            aria-label={`Sort direction: ${filter.sortDirection === 'asc' ? 'ascending' : 'descending'}. Toggle sort direction`}
            className="inline-flex h-11 min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <ArrowUpDown className="h-4 w-4" aria-hidden="true" />
            <span>{filter.sortDirection === 'asc' ? 'Asc' : 'Desc'}</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {navView === 'all' && (
          <div
            role="group"
            aria-label="Filter by status"
            className="grid grid-cols-3 rounded-lg border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-900 sm:inline-flex"
          >
            {statusOptions.map((opt) => {
              const active = filter.status === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFilter({ status: opt.value })}
                  aria-pressed={active}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <div>
            <label htmlFor="filter-category-select" className="sr-only">
              Filter by category
            </label>
            <select
              id="filter-category-select"
              value={filter.categoryId}
              onChange={(e) => setFilter({ categoryId: e.target.value })}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 sm:w-auto"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-priority-select" className="sr-only">
              Filter by priority
            </label>
            <select
              id="filter-priority-select"
              value={filter.priority}
              onChange={(e) =>
                setFilter({ priority: e.target.value as Priority | 'all' })
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 sm:w-auto"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-10 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50 whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset filters</span>
          </button>
        )}
      </div>
    </section>
  );
}
