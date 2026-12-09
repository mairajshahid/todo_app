import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBackupPayload,
  clearDraftInProgress,
  loadCategories,
  loadDraftInProgress,
  loadSettings,
  loadTasks,
  parseBackupJson,
  saveDraftInProgress,
  saveSettings,
  saveTasks,
  type StorageAdapter,
} from './storage';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '../utils/constants';

function createMemoryStorage(): StorageAdapter {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

test('storage initializes seed tasks once and respects empty user state afterwards', () => {
  const storage = createMemoryStorage();
  const initial = loadTasks(storage);
  assert.ok(initial.length >= 4);

  saveTasks([], storage);
  const afterClear = loadTasks(storage);
  assert.deepEqual(afterClear, []);
});

test('storage persists settings and editing drafts across restarts', () => {
  const storage = createMemoryStorage();
  saveSettings({ theme: 'dark', notificationsEnabled: false }, storage);
  assert.deepEqual(loadSettings(storage), {
    theme: 'dark',
    notificationsEnabled: false,
  });

  saveDraftInProgress(
    {
      editingTaskId: null,
      draft: {
        title: 'Unsaved task',
        description: 'Recovered after reload',
        dueDate: null,
        priority: 'high',
        categoryId: 'cat-work',
        reminderAt: null,
      },
    },
    storage
  );

  const recovered = loadDraftInProgress(storage);
  assert.equal(recovered?.draft.title, 'Unsaved task');

  clearDraftInProgress(storage);
  assert.equal(loadDraftInProgress(storage), null);
});

test('buildBackupPayload and parseBackupJson roundtrip tasks and reject malformed JSON', () => {
  const storage = createMemoryStorage();
  const tasks = loadTasks(storage);
  const categories = loadCategories(storage);
  const payload = buildBackupPayload(tasks, categories, DEFAULT_SETTINGS);

  const json = JSON.stringify(payload);
  const parsed = parseBackupJson(json);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.payload.tasks.length, tasks.length);
    assert.equal(parsed.payload.categories.length, DEFAULT_CATEGORIES.length);
  }

  const invalidJson = parseBackupJson('{not valid json');
  assert.equal(invalidJson.ok, false);

  const missingTasks = parseBackupJson(JSON.stringify({ version: 1 }));
  assert.equal(missingTasks.ok, false);
});
