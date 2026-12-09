import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Bell,
  Download,
  Moon,
  Plus,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';

const CATEGORY_SWATCHES = [
  '#4F46E5',
  '#0284C7',
  '#0D9488',
  '#16A34A',
  '#D97706',
  '#DC2626',
];

export function SettingsScreen() {
  const {
    settings,
    setTheme,
    setNotificationsEnabled,
    notificationPermission,
    requestNotifications,
    sendTestReminder,
    categories,
    addCategory,
    deleteCategory,
    exportBackup,
    importBackup,
    tasks,
  } = useTaskStore();

  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState(CATEGORY_SWATCHES[0]);
  const [backupMessage, setBackupMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [exportedPreview, setExportedPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    addCategory(trimmed, newCategoryColor);
    setNewCategoryName('');
  };

  const handleExportJson = () => {
    const payload = exportBackup();
    const jsonText = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `taskline-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setExportedPreview(jsonText);
    setBackupMessage({
      type: 'success',
      text: `Exported ${payload.tasks.length} tasks and ${payload.categories.length} categories to JSON.`,
    });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importBackup(text);
      if (result.ok) {
        setBackupMessage({
          type: 'success',
          text: `Restored ${result.count} tasks from backup file.`,
        });
      } else {
        setBackupMessage({
          type: 'error',
          text: result.error,
        });
      }
    } catch {
      setBackupMessage({
        type: 'error',
        text: 'Unable to read the selected backup file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  const permissionDescription =
    notificationPermission === 'granted'
      ? 'Browser notifications are allowed.'
      : notificationPermission === 'denied'
        ? 'Browser notifications are blocked in your browser settings. In-app reminder banners will still appear on screen.'
        : notificationPermission === 'unsupported'
          ? 'Browser notifications are unavailable in this environment. In-app reminder banners will still appear on screen.'
          : 'Enable browser notifications to receive alerts even when switching tabs.';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
          Settings & Backup
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Customize appearance, manage local reminders, and back up your tasks offline.
        </p>
      </div>

      {/* Theme Appearance */}
      <section
        aria-labelledby="settings-theme-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="settings-theme-heading"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Appearance
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Switch between light and dark color themes.
            </p>
          </div>

          <div
            role="group"
            aria-label="Theme selection"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-950"
          >
            <button
              type="button"
              onClick={() => setTheme('light')}
              aria-pressed={settings.theme === 'light'}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                settings.theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              aria-pressed={settings.theme === 'dark'}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-md px-3.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                settings.theme === 'dark'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Moon className="h-4 w-4" aria-hidden="true" />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </section>

      {/* Notifications */}
      <section
        aria-labelledby="settings-notifications-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2
              id="settings-notifications-heading"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Local Reminders
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {permissionDescription}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.notificationsEnabled}
            aria-label="Enable local reminders"
            onClick={() => setNotificationsEnabled(!settings.notificationsEnabled)}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
              settings.notificationsEnabled
                ? 'bg-indigo-600'
                : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                settings.notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          {notificationPermission === 'default' && (
            <button
              type="button"
              onClick={requestNotifications}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              <span>Allow Browser Notifications</span>
            </button>
          )}
          <button
            type="button"
            onClick={sendTestReminder}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            <span>Trigger Test Reminder</span>
          </button>
        </div>
      </section>

      {/* Categories */}
      <section
        aria-labelledby="settings-categories-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <h2
          id="settings-categories-heading"
          className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
        >
          Categories
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Organize tasks into dedicated groups.
        </p>

        <form onSubmit={handleAddCategory} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label htmlFor="new-category-name" className="sr-only">
            New category name
          </label>
          <input
            id="new-category-name"
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New category name..."
            maxLength={32}
            className="h-11 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
          />

          <div className="flex items-center gap-1.5" role="group" aria-label="Category color">
            {CATEGORY_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setNewCategoryColor(swatch)}
                aria-label={`Select color ${swatch}`}
                aria-pressed={newCategoryColor === swatch}
                className={`h-8 w-8 rounded-lg border-2 transition-transform ${
                  newCategoryColor === swatch
                    ? 'scale-105 border-slate-900 dark:border-white'
                    : 'border-transparent'
                }`}
                style={{ backgroundColor: swatch }}
              />
            ))}
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add</span>
          </button>
        </form>

        <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100 dark:divide-slate-800 dark:border-slate-800">
          {categories.map((cat) => (
            <li
              key={cat.id}
              className="flex items-center justify-between py-2.5 text-sm"
            >
              <span className="flex items-center gap-2.5 font-medium text-slate-800 dark:text-slate-200">
                <span
                  className="h-3 w-3 rounded-xs shrink-0"
                  style={{ backgroundColor: cat.color }}
                  aria-hidden="true"
                />
                <span>{cat.name}</span>
              </span>
              {categories.length > 1 && (
                <button
                  type="button"
                  onClick={() => deleteCategory(cat.id)}
                  aria-label={`Delete category '${cat.name}'`}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* JSON Export & Backup */}
      <section
        aria-labelledby="settings-backup-heading"
        className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6"
      >
        <h2
          id="settings-backup-heading"
          className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
        >
          Data Export & Backup (JSON)
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          All <span className="font-mono tabular-nums">{tasks.length}</span> tasks are stored locally on this device. Export a JSON backup or restore from a previous file.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export JSON Backup</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="sr-only"
            aria-label="Import JSON backup file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Restore from JSON</span>
          </button>
        </div>

        {backupMessage && (
          <p
            role="status"
            className={`mt-3 text-sm font-medium ${
              backupMessage.type === 'success'
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {backupMessage.text}
          </p>
        )}

        {exportedPreview && (
          <details className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <summary className="cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-400">
              Preview exported JSON backup
            </summary>
            <pre className="mt-2 max-h-48 overflow-auto font-mono text-xs text-slate-700 dark:text-slate-300">
              {exportedPreview}
            </pre>
          </details>
        )}
      </section>
    </div>
  );
}
