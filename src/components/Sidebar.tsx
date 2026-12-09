import {
  BarChart3,
  Calendar,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Inbox,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import type { NavView } from '../types/task';

export function Sidebar() {
  const {
    navView,
    setNavView,
    counts,
    categories,
    tasks,
    filter,
    setFilter,
    settings,
    toggleTheme,
  } = useTaskStore();

  const navItems: Array<{
    id: NavView;
    label: string;
    count?: number;
    icon: typeof Inbox;
  }> = [
    { id: 'all', label: 'All Tasks', count: counts.all, icon: Inbox },
    { id: 'today', label: 'Today', count: counts.today, icon: CalendarDays },
    { id: 'upcoming', label: 'Upcoming', count: counts.upcoming, icon: CalendarClock },
    { id: 'completed', label: 'Completed', count: counts.completed, icon: CheckCircle2 },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  const handleSelectNav = (id: NavView) => {
    setNavView(id);
    if (id !== 'settings') {
      setFilter({ categoryId: 'all' });
    }
  };

  const handleSelectCategory = (categoryId: string) => {
    setNavView('all');
    setFilter({
      categoryId: filter.categoryId === categoryId ? 'all' : categoryId,
    });
  };

  return (
    <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 dark:lg:border-slate-800 lg:bg-white dark:lg:bg-slate-900">
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100 dark:border-slate-800/80">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
          Taskline
        </span>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={settings.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          {settings.theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <nav aria-label="Task views" className="mt-4 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = navView === item.id && filter.categoryId === 'all';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="mt-6 px-4">
        <h2 className="px-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          Categories
        </h2>
        <div className="mt-2 space-y-1">
          {categories.map((cat) => {
            const catCount = tasks.filter(
              (t) => t.categoryId === cat.id && !t.isCompleted
            ).length;
            const isSelected = navView !== 'settings' && filter.categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                  isSelected
                    ? 'bg-slate-100 font-medium text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-200'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <span
                    className="h-2.5 w-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: cat.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{cat.name}</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                  {catCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-auto border-t border-slate-100 dark:border-slate-800/80 p-3">
        <button
          type="button"
          onClick={() => setNavView('settings')}
          aria-current={navView === 'settings' ? 'page' : undefined}
          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
            navView === 'settings'
              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
              : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
          }`}
        >
          <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Settings & Backup</span>
        </button>
      </div>
    </aside>
  );
}
