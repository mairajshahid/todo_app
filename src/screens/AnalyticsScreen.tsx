import { useMemo } from 'react';
import { useTaskStore } from '../store/useTaskStore';
import { computeAnalyticsSummary } from '../utils/analyticsLogic';

export function AnalyticsScreen() {
  const { tasks, categories } = useTaskStore();

  const summary = useMemo(
    () => computeAnalyticsSummary(tasks, categories, new Date()),
    [tasks, categories]
  );

  const maxDailyCount = Math.max(
    1,
    ...summary.last7Days.map((day) => day.count)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
          Productivity Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Completion streaks, weekly activity, and task distribution calculated locally.
        </p>
      </div>

      {/* KPI Strip */}
      <section
        aria-label="Key productivity metrics"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Current Streak
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.currentStreakDays}{' '}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
              {summary.currentStreakDays === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
            Best: {summary.bestStreakDays}d
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Completion Rate
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.completionRate}%
          </p>
          <p className="mt-1 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
            {summary.completedTasks} of {summary.totalTasks} done
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Active Tasks
          </p>
          <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {summary.activeTasks}
          </p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Remaining
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Overdue
          </p>
          <p
            className={`mt-2 font-mono text-2xl font-bold tabular-nums ${
              summary.overdueTasks > 0
                ? 'text-red-600 dark:text-red-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {summary.overdueTasks}
          </p>
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            Past due time
          </p>
        </div>
      </section>

      {/* 7-day completion activity */}
      <section
        aria-labelledby="weekly-activity-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <div className="flex items-baseline justify-between">
          <div>
            <h2
              id="weekly-activity-heading"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              7-Day Completion Activity
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Tasks completed per day over the past week.
            </p>
          </div>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {summary.last7Days.reduce((acc, d) => acc + d.count, 0)} this week
          </span>
        </div>

        <div className="mt-6 grid grid-cols-7 items-end gap-2 sm:gap-4 h-36">
          {summary.last7Days.map((point) => {
            const heightPct =
              point.count === 0 ? 6 : Math.max(16, Math.round((point.count / maxDailyCount) * 100));
            return (
              <div
                key={point.dateKey}
                className="flex h-full flex-col items-center justify-end gap-2"
              >
                <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {point.count}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    aria-label={`${point.label}: ${point.count} completed`}
                    className={`w-full max-w-[36px] rounded-t-md transition-all ${
                      point.count > 0
                        ? 'bg-indigo-600 dark:bg-indigo-500'
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Category & Priority Breakdown */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section
          aria-labelledby="category-breakdown-heading"
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
        >
          <h2
            id="category-breakdown-heading"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            By Category
          </h2>
          <div className="mt-4 space-y-3.5">
            {summary.byCategory.map((item) => {
              const pct =
                item.total === 0 ? 0 : Math.round((item.completed / item.total) * 100);
              return (
                <div key={item.category.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                      <span
                        className="h-2.5 w-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: item.category.color }}
                        aria-hidden="true"
                      />
                      <span>{item.category.name}</span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {item.completed}/{item.total} done
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: item.category.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="priority-breakdown-heading"
          className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
        >
          <h2
            id="priority-breakdown-heading"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            By Priority
          </h2>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {(
              [
                { key: 'high', label: 'High Priority', colorClass: 'text-red-600 dark:text-red-400' },
                { key: 'medium', label: 'Medium Priority', colorClass: 'text-amber-600 dark:text-amber-400' },
                { key: 'low', label: 'Low Priority', colorClass: 'text-slate-600 dark:text-slate-400' },
              ] as const
            ).map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between py-3 text-sm"
              >
                <span className={`font-medium ${row.colorClass}`}>{row.label}</span>
                <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                  {summary.byPriority[row.key]}{' '}
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {summary.byPriority[row.key] === 1 ? 'task' : 'tasks'}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
