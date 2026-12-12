# TaskFlow architecture

## Presentation

Expo Router loads src/app/index.tsx and the root TaskFlow provider. src/features/taskflow contains the responsive workspace, three-step onboarding, appearance preferences, shared controls and task editor. Phone navigation and desktop navigation use the same task state.

The task editor uses a bounded modal with a fixed header and action footer. Only the input fields scroll. Safe-area spacing, iOS/Android keyboard avoidance and visible save errors support compact screens. React Native styles are used directly; no utility-CSS runtime is required.

## Task model and services

src/features/todo/types.ts defines tasks and task input. model.ts validates fields, handles date-only calendar values, composes search/filter conditions and calculates completion analytics. services.ts owns CRUD operations and serializes writes with a promise queue. use-todos.ts exposes this behavior to the interface.

The storage adapter uses AsyncStorage and propagates failures. State changes follow successful persistence. Existing records receive safe defaults for optional fields when read; their IDs and completion state are preserved. The persistence key stays stable between releases.

## Preferences

The TaskFlow provider stores appearance, onboarding completion and custom categories separately from tasks. Preference writes are also serialized. The palette supports system/light/dark appearance, and animation preferences follow the device's reduced-motion setting.

## Analytics

Completion percentage and category progress derive from current tasks. The seven-day chart uses saved completion timestamps. Reopening a task clears its completion timestamp; completing it again records the latest completion. Tasks without historical timestamps contribute to total completion but are not assigned invented activity dates.

## Platform behavior

The application supports Android/iOS through Expo Go and native builds, and responsive web through Expo Router's single-page output. Browser storage is scoped to its origin. No backend, authentication, tracking, sync, push reminders or seeded demo records are part of the runtime.
