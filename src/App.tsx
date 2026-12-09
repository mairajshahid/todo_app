import { useState } from 'react';
import { MobileBottomNav, MobileTopBar } from './components/MobileNav';
import { Sidebar } from './components/Sidebar';
import { TaskFormModal } from './components/TaskFormModal';
import { UndoToast } from './components/UndoToast';
import { AnalyticsScreen } from './screens/AnalyticsScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { HomeScreen } from './screens/HomeScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TaskStoreProvider, useTaskStore } from './store/useTaskStore';
import type { Task, TaskDraft } from './types/task';

function AppShell() {
  const { navView, tasks, recoveredDraft } = useTaskStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [resumeDraftData, setResumeDraftData] = useState<TaskDraft | null>(null);
  const [defaultDueDate, setDefaultDueDate] = useState<string | null>(null);

  const openNewTaskModal = (dueDateOverride: string | null = null) => {
    setEditingTask(null);
    setResumeDraftData(null);
    setDefaultDueDate(dueDateOverride);
    setIsModalOpen(true);
  };

  const openEditTaskModal = (task: Task) => {
    setEditingTask(task);
    setResumeDraftData(null);
    setDefaultDueDate(null);
    setIsModalOpen(true);
  };

  const openRecoveredDraftModal = () => {
    if (!recoveredDraft) return;
    const matchedTask = recoveredDraft.editingTaskId
      ? tasks.find((t) => t.id === recoveredDraft.editingTaskId) ?? null
      : null;
    setEditingTask(matchedTask);
    setResumeDraftData(recoveredDraft.draft);
    setDefaultDueDate(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
    setResumeDraftData(null);
    setDefaultDueDate(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 lg:flex">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />

        <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:py-8">
          {navView === 'settings' ? (
            <SettingsScreen />
          ) : navView === 'calendar' ? (
            <CalendarScreen
              onAddTaskForDate={(dateIso) => openNewTaskModal(dateIso)}
              onEditTask={openEditTaskModal}
            />
          ) : navView === 'analytics' ? (
            <AnalyticsScreen />
          ) : (
            <HomeScreen
              onAddTask={() => openNewTaskModal(null)}
              onEditTask={openEditTaskModal}
              onResumeDraft={openRecoveredDraftModal}
            />
          )}
        </main>
      </div>

      <MobileBottomNav onAddTask={() => openNewTaskModal(null)} />

      <TaskFormModal
        isOpen={isModalOpen}
        editingTask={editingTask}
        initialDraft={resumeDraftData}
        defaultDueDate={defaultDueDate}
        onClose={closeModal}
      />

      <UndoToast />
    </div>
  );
}

export default function App() {
  return (
    <TaskStoreProvider>
      <AppShell />
    </TaskStoreProvider>
  );
}
