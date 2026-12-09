import {
  BarChart3,
  Calendar,
  CalendarDays,
  Inbox,
  Moon,
  Plus,
  Settings,
  Sun,
} from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import type { NavView } from '../types/task';

interface MobileNavProps {
  onAddTask: () => void;
}

export function MobileTopBar() {
  const { navView, settings, toggleTheme } = useTaskStore();

  const titleMap: Record<NavView, string> = {
    all: 'Taskline',
    today: 'Today',
    upcoming: 'Upcoming',
    completed: 'Completed',
    calendar: 'Calendar',
    analytics: 'Analytics',
    settings: 'Settings',
  };

  return (
    <header className="sticky top-0 z-30 flex h-[52px] items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 lg:hidden">
      <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
        {titleMap[navView]}
      </span>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={settings.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
      >
        {settings.theme === 'dark' ? (
          <Sun className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Moon className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </header>
  );
}

export function MobileBottomNav({ onAddTask }: MobileNavProps) {
  const { navView, setNavView } = useTaskStore();

  const tabs: Array<{ id: NavView; label: string; icon: typeof Inbox }> = [
    { id: 'all', label: 'Tasks', icon: Inbox },
    { id: 'today', label: 'Today', icon: CalendarDays },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'analytics', label: 'Insights', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {navView !== 'settings' && navView !== 'analytics' && (
        <button
          type="button"
          onClick={onAddTask}
          aria-label="Add new task"
          className="fixed bottom-[72px] right-4 z-40 flex h-13 w-13 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-700 active:scale-95 transition-transform lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <Plus className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-14 grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = navView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setNavView(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
