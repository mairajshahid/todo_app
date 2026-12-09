# Taskline — Offline-First To-Do List Application

Taskline is a fast, privacy-friendly, offline-first task manager built with React, TypeScript, and Tailwind CSS based on the *Cross-Platform To-Do List App* semester project proposal. All tasks, categories, drafts, and settings persist locally on-device with zero account sign-in or external tracking.

## Features

### Core MVP
- **Task CRUD & Quick Capture**: Create, edit, and delete tasks with title, notes, due date/time, priority (`Low`, `Medium`, `High`), category, and optional reminder time.
- **Completion & Instant Undo**: Mark tasks complete or incomplete with a 1-click Undo banner.
- **Smart Grouping**: Automatically organizes tasks into **Today** (including overdue items), **Upcoming**, and **Completed** views.
- **Search, Filter & Sort**: Filter by status (`All`, `Active`, `Completed`), category, priority, and keyword search; sort ascending/descending by due date, priority, status, or creation time.
- **Local Reminders**: Schedules local browser notifications (`Notification` API) with an automatic in-app reminder banner fallback if browser notification permissions are denied or unsupported.
- **Light & Dark Themes**: Accessible light and dark theme switching persisted locally.
- **JSON Backup & Restore**: Export all tasks, categories, and settings as a `.json` backup file and restore from a saved backup.
- **Crash/Restart Draft Recovery**: Unsaved task edits are preserved across accidental page reloads.

### Extended Features
- **Subtasks / Step Checklists**: Add, toggle, and track step-by-step subtasks (`completed/total steps`) directly inside each task row.
- **Recurring Tasks**: Repeat tasks `Daily`, `Weekly`, or `Monthly`—completing a recurring task automatically schedules the next occurrence with shifted due and reminder times (and reverses cleanly on Undo).
- **Monthly Calendar View**: Browse tasks across a 7-column monthly calendar grid, inspect any day's schedule, and add tasks pre-filled for a chosen date.
- **Productivity & Streak Analytics**: Track current and best completion streaks, completion rate, overdue count, 7-day completion activity, and category/priority breakdowns.

## Architecture & Folder Structure

```text
src/
├── components/       # Reusable UI (TaskItem, TaskFormModal, FilterBar, Sidebar, MobileNav, UndoToast, ReminderBanner, EmptyState)
├── screens/          # Top-level views (HomeScreen, CalendarScreen, AnalyticsScreen, SettingsScreen)
├── store/            # Central React state provider (useTaskStore.tsx)
├── services/         # Local persistence & JSON backup (storage.ts) + local notifications (notifications.ts)
├── types/            # Core TypeScript domain models (task.ts)
└── utils/            # Pure business logic (taskLogic.ts, analyticsLogic.ts, calendarHelpers.ts, dateHelpers.ts, constants.ts)
```

## Core Data Model

- **Task**: `id`, `title`, `description`, `dueDate`, `priority`, `categoryId`, `isCompleted`, `completedAt`, `createdAt`, `updatedAt`, `reminderAt`, `reminderFired`, `recurrence`, `subtasks`
- **Category**: `id`, `name`, `color`
- **Subtask**: `id`, `title`, `isCompleted`

## Development & Testing

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm run dev

# Run unit tests (store logic, recurrence, date helpers, analytics, storage & JSON backup)
npx --yes tsx --test src/utils/taskLogic.test.ts src/services/storage.test.ts src/utils/analyticsLogic.test.ts

# Typecheck and production build
npm run lint
npm run build
```
