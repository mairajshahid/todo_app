import { useEffect, useState, type FormEvent } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { useTaskStore } from '../store/useTaskStore';
import type {
  Priority,
  RecurrenceRule,
  Subtask,
  Task,
  TaskDraft,
} from '../types/task';
import { PRIORITY_LABELS, RECURRENCE_LABELS } from '../utils/constants';
import { toDateTimeLocalValue } from '../utils/dateHelpers';
import { validateTaskDraft } from '../utils/taskLogic';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  initialDraft?: TaskDraft | null;
  defaultDueDate?: string | null;
  onClose: () => void;
}

export function TaskFormModal({
  isOpen,
  editingTask,
  initialDraft,
  defaultDueDate,
  onClose,
}: TaskFormModalProps) {
  const { categories, addTask, updateTask, persistDraft, clearPersistedDraft } =
    useTaskStore();

  const defaultCategoryId = categories[0]?.id ?? 'cat-study';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [reminderAt, setReminderAt] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [categoryId, setCategoryId] = useState(defaultCategoryId);
  const [recurrence, setRecurrence] = useState<RecurrenceRule>('none');
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [titleError, setTitleError] = useState<string | undefined>();
  const [reminderError, setReminderError] = useState<string | undefined>();

  useEffect(() => {
    if (!isOpen) return;

    if (initialDraft) {
      setTitle(initialDraft.title);
      setDescription(initialDraft.description);
      setDueDate(toDateTimeLocalValue(initialDraft.dueDate));
      setReminderAt(toDateTimeLocalValue(initialDraft.reminderAt));
      setPriority(initialDraft.priority);
      setCategoryId(initialDraft.categoryId || defaultCategoryId);
      setRecurrence(initialDraft.recurrence ?? 'none');
      setSubtasks(initialDraft.subtasks ?? []);
    } else if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setDueDate(toDateTimeLocalValue(editingTask.dueDate));
      setReminderAt(toDateTimeLocalValue(editingTask.reminderAt));
      setPriority(editingTask.priority);
      setCategoryId(editingTask.categoryId || defaultCategoryId);
      setRecurrence(editingTask.recurrence ?? 'none');
      setSubtasks(editingTask.subtasks ?? []);
    } else {
      setTitle('');
      setDescription('');
      setDueDate(defaultDueDate ? toDateTimeLocalValue(defaultDueDate) : '');
      setReminderAt('');
      setPriority('medium');
      setCategoryId(defaultCategoryId);
      setRecurrence('none');
      setSubtasks([]);
    }
    setNewSubtaskTitle('');
    setTitleError(undefined);
    setReminderError(undefined);
  }, [isOpen, editingTask, initialDraft, defaultDueDate, defaultCategoryId]);

  useEffect(() => {
    if (!isOpen) return;
    if (
      !title.trim() &&
      !description.trim() &&
      !dueDate &&
      !reminderAt &&
      subtasks.length === 0
    ) {
      return;
    }
    persistDraft({
      editingTaskId: editingTask?.id ?? null,
      draft: {
        title,
        description,
        dueDate: dueDate || null,
        priority,
        categoryId,
        reminderAt: reminderAt || null,
        recurrence,
        subtasks,
      },
    });
  }, [
    isOpen,
    editingTask,
    title,
    description,
    dueDate,
    reminderAt,
    priority,
    categoryId,
    recurrence,
    subtasks,
    persistDraft,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearPersistedDraft();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose, clearPersistedDraft]);

  if (!isOpen) return null;

  const handleCancel = () => {
    clearPersistedDraft();
    onClose();
  };

  const applyReminderOffset = (minutesBefore: number) => {
    const base = dueDate ? new Date(dueDate) : new Date(Date.now() + 60 * 60 * 1000);
    if (Number.isNaN(base.getTime())) return;
    const target = new Date(base.getTime() - minutesBefore * 60 * 1000);
    setReminderAt(toDateTimeLocalValue(target.toISOString()));
  };

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [
      ...prev,
      {
        id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
        isCompleted: false,
      },
    ]);
    setNewSubtaskTitle('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const pendingSubtask = newSubtaskTitle.trim();
    const finalSubtasks = pendingSubtask
      ? [
          ...subtasks,
          {
            id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            title: pendingSubtask,
            isCompleted: false,
          },
        ]
      : subtasks;

    const draft: TaskDraft = {
      title,
      description,
      dueDate: dueDate || null,
      priority,
      categoryId,
      reminderAt: reminderAt || null,
      recurrence,
      subtasks: finalSubtasks,
    };

    const validation = validateTaskDraft(draft);
    if (!validation.valid) {
      setTitleError(validation.errors.title);
      setReminderError(validation.errors.reminderAt);
      return;
    }

    if (editingTask) {
      updateTask(editingTask.id, draft);
    } else {
      addTask(draft);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={handleCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-t-3xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-2xl max-h-[90vh] overflow-y-auto"
      >
        <div
          className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700 sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <h2
            id="task-modal-title"
            className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
          >
            {editingTask ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Close task form"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="task-title-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Title
            </label>
            <input
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (titleError) setTitleError(undefined);
              }}
              placeholder="e.g., Submit semester project report"
              autoFocus
              aria-invalid={Boolean(titleError)}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            {titleError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                {titleError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-description-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Notes (optional)
            </label>
            <textarea
              id="task-description-input"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details, links, or notes..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-due-input"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Due Date & Time
              </label>
              <input
                id="task-due-input"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="task-category-select"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Category
              </label>
              <select
                id="task-category-select"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Priority
              </span>
              <div
                role="group"
                aria-label="Task priority"
                className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1 dark:border-slate-800 dark:bg-slate-950"
              >
                {(['low', 'medium', 'high'] as Priority[]).map((level) => {
                  const selected = priority === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setPriority(level)}
                      aria-pressed={selected}
                      className={`min-h-[38px] rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        selected
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-100'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                      }`}
                    >
                      {PRIORITY_LABELS[level]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="task-recurrence-select"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Repeat
              </label>
              <select
                id="task-recurrence-select"
                value={recurrence}
                onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}
                className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {(Object.keys(RECURRENCE_LABELS) as RecurrenceRule[]).map((rule) => (
                  <option key={rule} value={rule}>
                    {RECURRENCE_LABELS[rule]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="task-reminder-input"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Reminder Time (optional)
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyReminderOffset(15)}
                  className="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50 whitespace-nowrap"
                >
                  15m before
                </button>
                <button
                  type="button"
                  onClick={() => applyReminderOffset(60)}
                  className="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50 whitespace-nowrap"
                >
                  1h before
                </button>
              </div>
            </div>
            <input
              id="task-reminder-input"
              type="datetime-local"
              value={reminderAt}
              onChange={(e) => {
                setReminderAt(e.target.value);
                if (reminderError) setReminderError(undefined);
              }}
              className="mt-1.5 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {reminderError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                {reminderError}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="new-subtask-input"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              Subtasks (optional)
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="new-subtask-input"
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                placeholder="Add a step..."
                className="h-10 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Step</span>
              </button>
            </div>

            {subtasks.length > 0 && (
              <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                {subtasks.map((sub) => (
                  <li
                    key={sub.id}
                    className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setSubtasks((prev) =>
                          prev.map((item) =>
                            item.id === sub.id
                              ? { ...item, isCompleted: !item.isCompleted }
                              : item
                          )
                        )
                      }
                      className="flex min-w-0 flex-1 items-center gap-2 text-left"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                          sub.isCompleted
                            ? 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {sub.isCompleted && <Check className="h-3 w-3" aria-hidden="true" />}
                      </span>
                      <span
                        className={`truncate text-xs ${
                          sub.isCompleted
                            ? 'text-slate-400 line-through'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSubtasks((prev) => prev.filter((item) => item.id !== sub.id))
                      }
                      aria-label={`Remove subtask '${sub.title}'`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-indigo-600 px-5 text-sm font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
