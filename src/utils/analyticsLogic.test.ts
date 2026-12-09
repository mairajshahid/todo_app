import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAnalyticsSummary } from './analyticsLogic';
import { buildMonthCalendarGrid } from './calendarHelpers';
import { DEFAULT_CATEGORIES } from './constants';
import { createTaskRecord } from './taskLogic';
import type { Task } from '../types/task';

const NOW = new Date('2026-12-08T12:00:00');

test('computeAnalyticsSummary calculates streaks, completion rate, and 7-day buckets', () => {
  const tasks: Task[] = [
    {
      ...createTaskRecord(
        {
          title: 'Today done',
          description: '',
          dueDate: '2026-12-08T09:00',
          priority: 'high',
          categoryId: 'cat-study',
          reminderAt: null,
        },
        't1',
        NOW
      ),
      isCompleted: true,
      completedAt: '2026-12-08T10:00:00',
    },
    {
      ...createTaskRecord(
        {
          title: 'Yesterday done',
          description: '',
          dueDate: '2026-12-07T09:00',
          priority: 'medium',
          categoryId: 'cat-work',
          reminderAt: null,
        },
        't2',
        NOW
      ),
      isCompleted: true,
      completedAt: '2026-12-07T15:00:00',
    },
    {
      ...createTaskRecord(
        {
          title: 'Two days ago done',
          description: '',
          dueDate: '2026-12-06T09:00',
          priority: 'low',
          categoryId: 'cat-study',
          reminderAt: null,
        },
        't3',
        NOW
      ),
      isCompleted: true,
      completedAt: '2026-12-06T18:00:00',
    },
    createTaskRecord(
      {
        title: 'Overdue active',
        description: '',
        dueDate: '2026-12-08T08:00',
        priority: 'high',
        categoryId: 'cat-study',
        reminderAt: null,
      },
      't4',
      NOW
    ),
  ];

  const summary = computeAnalyticsSummary(tasks, DEFAULT_CATEGORIES, NOW);
  assert.equal(summary.totalTasks, 4);
  assert.equal(summary.completedTasks, 3);
  assert.equal(summary.activeTasks, 1);
  assert.equal(summary.overdueTasks, 1);
  assert.equal(summary.completionRate, 75);
  assert.equal(summary.currentStreakDays, 3);
  assert.equal(summary.bestStreakDays, 3);
  assert.equal(summary.last7Days.length, 7);
  assert.equal(summary.last7Days[6].count, 1);
  assert.equal(summary.byPriority.high, 2);
});

test('computeAnalyticsSummary handles empty task list cleanly', () => {
  const summary = computeAnalyticsSummary([], DEFAULT_CATEGORIES, NOW);
  assert.equal(summary.totalTasks, 0);
  assert.equal(summary.completionRate, 0);
  assert.equal(summary.currentStreakDays, 0);
  assert.equal(summary.bestStreakDays, 0);
});

test('buildMonthCalendarGrid produces 42 cells and maps tasks by local due date', () => {
  const tasks: Task[] = [
    createTaskRecord(
      {
        title: 'Dec 8 task',
        description: '',
        dueDate: '2026-12-08T17:00',
        priority: 'medium',
        categoryId: 'cat-study',
        reminderAt: null,
      },
      'cal-1',
      NOW
    ),
  ];

  const cells = buildMonthCalendarGrid(2026, 11, tasks, NOW); // Dec = 11
  assert.equal(cells.length, 42);
  const dec8 = cells.find((c) => c.dateKey === '2026-12-08');
  assert.ok(dec8);
  assert.equal(dec8.isToday, true);
  assert.equal(dec8.tasks.length, 1);
});
