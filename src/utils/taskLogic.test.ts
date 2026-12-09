import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceDateByRecurrence,
  computeTaskCounts,
  createNextRecurringTask,
  createTaskRecord,
  filterTasks,
  getDueReminders,
  groupTasksForHome,
  sortTasks,
  updateTaskRecord,
  validateTaskDraft,
} from './taskLogic';
import { formatDueDateLabel, isOverdue } from './dateHelpers';
import { DEFAULT_FILTER_STATE } from './constants';
import type { Task, TaskDraft } from '../types/task';

const FIXED_NOW = new Date('2026-12-08T12:00:00');

function makeDraft(overrides: Partial<TaskDraft> = {}): TaskDraft {
  return {
    title: 'Prepare lab report',
    description: 'Include benchmark tables',
    dueDate: '2026-12-08T17:00',
    priority: 'medium',
    categoryId: 'cat-study',
    reminderAt: null,
    ...overrides,
  };
}

test('validateTaskDraft rejects empty and oversized titles', () => {
  const emptyResult = validateTaskDraft(makeDraft({ title: '   ' }));
  assert.equal(emptyResult.valid, false);
  assert.ok(emptyResult.errors.title);

  const longResult = validateTaskDraft(makeDraft({ title: 'a'.repeat(201) }));
  assert.equal(longResult.valid, false);
  assert.ok(longResult.errors.title);

  const validResult = validateTaskDraft(makeDraft({ title: '  Valid Task  ' }));
  assert.equal(validResult.valid, true);
});

test('createTaskRecord and updateTaskRecord trim fields and reset reminderFired on change', () => {
  const created = createTaskRecord(
    makeDraft({ title: '  Draft Proposal  ', reminderAt: '2026-12-08T16:00' }),
    't-1',
    FIXED_NOW
  );
  assert.equal(created.title, 'Draft Proposal');
  assert.equal(created.isCompleted, false);
  assert.equal(created.reminderFired, false);

  const firedTask: Task = { ...created, reminderFired: true };
  const updatedSameReminder = updateTaskRecord(
    firedTask,
    makeDraft({ title: 'Updated Proposal', reminderAt: '2026-12-08T16:00' }),
    FIXED_NOW
  );
  assert.equal(updatedSameReminder.reminderFired, true);

  const updatedNewReminder = updateTaskRecord(
    firedTask,
    makeDraft({ title: 'Updated Proposal', reminderAt: '2026-12-08T18:00' }),
    FIXED_NOW
  );
  assert.equal(updatedNewReminder.reminderFired, false);
});

test('filterTasks filters by navView, status, category, priority, and keyword', () => {
  const tasks: Task[] = [
    {
      ...createTaskRecord(makeDraft({ title: 'Overdue Quiz', dueDate: '2026-12-07T09:00', priority: 'high', categoryId: 'cat-study' }), '1', FIXED_NOW),
    },
    {
      ...createTaskRecord(makeDraft({ title: 'Today Standup', dueDate: '2026-12-08T15:00', priority: 'medium', categoryId: 'cat-work' }), '2', FIXED_NOW),
    },
    {
      ...createTaskRecord(makeDraft({ title: 'Future Dental Visit', dueDate: '2026-12-12T11:00', priority: 'low', categoryId: 'cat-health' }), '3', FIXED_NOW),
    },
    {
      ...createTaskRecord(makeDraft({ title: 'Completed Lab', dueDate: '2026-12-06T11:00', priority: 'high', categoryId: 'cat-study' }), '4', FIXED_NOW),
      isCompleted: true,
    },
  ];

  const todayOnly = filterTasks(tasks, DEFAULT_FILTER_STATE, 'today', FIXED_NOW);
  assert.deepEqual(todayOnly.map((t) => t.id), ['1', '2']);

  const upcomingOnly = filterTasks(tasks, DEFAULT_FILTER_STATE, 'upcoming', FIXED_NOW);
  assert.deepEqual(upcomingOnly.map((t) => t.id), ['3']);

  const completedOnly = filterTasks(tasks, DEFAULT_FILTER_STATE, 'completed', FIXED_NOW);
  assert.deepEqual(completedOnly.map((t) => t.id), ['4']);

  const studyHigh = filterTasks(
    tasks,
    { ...DEFAULT_FILTER_STATE, categoryId: 'cat-study', priority: 'high' },
    'all',
    FIXED_NOW
  );
  assert.deepEqual(studyHigh.map((t) => t.id), ['4', '1']);

  const keywordMatch = filterTasks(
    tasks,
    { ...DEFAULT_FILTER_STATE, search: 'dental' },
    'all',
    FIXED_NOW
  );
  assert.deepEqual(keywordMatch.map((t) => t.id), ['3']);
});

test('sortTasks orders by priority and dueDate correctly', () => {
  const tasks: Task[] = [
    createTaskRecord(makeDraft({ title: 'Low', priority: 'low', dueDate: '2026-12-09T10:00' }), 'a', FIXED_NOW),
    createTaskRecord(makeDraft({ title: 'High', priority: 'high', dueDate: '2026-12-10T10:00' }), 'b', FIXED_NOW),
    createTaskRecord(makeDraft({ title: 'Medium', priority: 'medium', dueDate: null }), 'c', FIXED_NOW),
  ];

  const byPriorityDesc = sortTasks(tasks, 'priority', 'desc');
  assert.deepEqual(byPriorityDesc.map((t) => t.id), ['b', 'c', 'a']);

  const byDueAsc = sortTasks(tasks, 'dueDate', 'asc');
  assert.deepEqual(byDueAsc.map((t) => t.id), ['a', 'b', 'c']);
});

test('groupTasksForHome and computeTaskCounts partition tasks cleanly', () => {
  const tasks: Task[] = [
    createTaskRecord(makeDraft({ dueDate: '2026-12-08T15:00' }), 'today', FIXED_NOW),
    createTaskRecord(makeDraft({ dueDate: '2026-12-10T15:00' }), 'upcoming', FIXED_NOW),
    createTaskRecord(makeDraft({ dueDate: null }), 'undated', FIXED_NOW),
    { ...createTaskRecord(makeDraft({ dueDate: '2026-12-08T09:00' }), 'done', FIXED_NOW), isCompleted: true },
  ];

  const grouped = groupTasksForHome(tasks, FIXED_NOW);
  assert.equal(grouped.today.length, 1);
  assert.equal(grouped.upcoming.length, 2);
  assert.equal(grouped.completed.length, 1);

  const counts = computeTaskCounts(tasks, FIXED_NOW);
  assert.deepEqual(counts, {
    all: 4,
    active: 3,
    today: 1,
    upcoming: 2,
    completed: 1,
  });
});

test('getDueReminders returns only active unfired due reminders', () => {
  const tasks: Task[] = [
    createTaskRecord(makeDraft({ reminderAt: '2026-12-08T11:30' }), 'due', FIXED_NOW),
    createTaskRecord(makeDraft({ reminderAt: '2026-12-08T14:00' }), 'future', FIXED_NOW),
    { ...createTaskRecord(makeDraft({ reminderAt: '2026-12-08T11:00' }), 'fired', FIXED_NOW), reminderFired: true },
    { ...createTaskRecord(makeDraft({ reminderAt: '2026-12-08T11:00' }), 'done', FIXED_NOW), isCompleted: true },
  ];

  const due = getDueReminders(tasks, FIXED_NOW);
  assert.deepEqual(due.map((t) => t.id), ['due']);
});

test('dateHelpers detects overdue state and formats due labels', () => {
  assert.equal(isOverdue('2026-12-08T11:00', false, FIXED_NOW), true);
  assert.equal(isOverdue('2026-12-08T11:00', true, FIXED_NOW), false);
  assert.equal(isOverdue('2026-12-08T13:00', false, FIXED_NOW), false);
  assert.ok(formatDueDateLabel('2026-12-08T17:00', FIXED_NOW).startsWith('Today,'));
  assert.ok(formatDueDateLabel('2026-12-09T09:00', FIXED_NOW).startsWith('Tomorrow,'));
  assert.equal(formatDueDateLabel(null, FIXED_NOW), 'No due date');
});

test('advanceDateByRecurrence and createNextRecurringTask shift dates and reset subtasks', () => {
  assert.equal(
    advanceDateByRecurrence('2026-12-08T09:00', 'daily', FIXED_NOW),
    '2026-12-09T09:00'
  );
  assert.equal(
    advanceDateByRecurrence('2026-12-08T09:00', 'weekly', FIXED_NOW),
    '2026-12-15T09:00'
  );
  assert.equal(
    advanceDateByRecurrence('2026-12-08T09:00', 'monthly', FIXED_NOW),
    '2027-01-08T09:00'
  );

  const recurringTask = createTaskRecord(
    makeDraft({
      title: 'Weekly Review',
      dueDate: '2026-12-08T17:00',
      reminderAt: '2026-12-08T16:30',
      recurrence: 'weekly',
      subtasks: [{ id: 's1', title: 'Check inbox', isCompleted: true }],
    }),
    'rec-1',
    FIXED_NOW
  );

  const nextTask = createNextRecurringTask(recurringTask, 'rec-2', FIXED_NOW);
  assert.ok(nextTask);
  assert.equal(nextTask.id, 'rec-2');
  assert.equal(nextTask.dueDate, '2026-12-15T17:00');
  assert.equal(nextTask.reminderAt, '2026-12-15T16:30');
  assert.equal(nextTask.isCompleted, false);
  assert.equal(nextTask.subtasks?.[0]?.isCompleted, false);
});
