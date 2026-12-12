# TaskFlow

**Find your focus. Feel your flow.**

A mobile-first productivity app for Android, iPhone and the web. Plan your day, organize tasks and see progress in a calm purple-and-lavender workspace. Version **1.1.0**.

![TaskFlow dashboard](screenshots/dashboard-light.jpg)

[View screenshots](screenshots/README.md) · [Mobile gallery](screenshots/mobile/README.md) · [Portfolio case study](docs/PORTFOLIO.md) · [Architecture](docs/ARCHITECTURE.md)

## Features

- Guided onboarding and a responsive dashboard
- Create, edit, complete and delete tasks with confirmation
- A persistent save footer that stays accessible while task fields scroll
- Categories, priorities, optional notes and local-calendar due dates
- Search and combined status, category and priority filters
- Completion totals, weekly activity and category progress
- System, light and dark appearance with reduced-motion-aware transitions
- Offline persistence with visible save errors and serialized writes

## Stack

| Layer             | Technology                                  |
| ----------------- | ------------------------------------------- |
| App framework     | Expo SDK 58 / React Native 0.88             |
| Interface         | React 19.3, TypeScript, React Native styles |
| Navigation        | Expo Router                                 |
| Local storage     | AsyncStorage                                |
| Icons and artwork | Lucide, SVG and original TaskFlow branding  |
| Validation        | Node test runner, TypeScript, Expo Doctor   |

## Run locally

Use Node 22 LTS (22.13+) or Node 24 LTS (24.3+, recommended) with pnpm.

```sh
pnpm install --frozen-lockfile
pnpm mobile
```

Open the project with an SDK 58-compatible Expo Go app. Connect the phone and computer to the same Wi-Fi and scan the terminal QR code. Keep the development server running.

For the browser preview:

```sh
pnpm web
```

For a static web build:

```sh
pnpm build:web
```

## Quality checks

```sh
pnpm test
pnpm typecheck
pnpm dlx expo-doctor
```

The regression suite covers task operations, validation, persistence failures, concurrency, filtering and analytics. See [validation details](docs/VALIDATION.md).

## Project structure

```text
src/
  app/                 Expo Router entry and root provider
  features/taskflow/   Screens, task editor, shared UI and appearance
  features/todo/       Task model, services, filters, analytics and hook
  lib/storage.ts       Local persistence adapter
tests/                 Task and storage regression tests
assets/                TaskFlow logo and launcher artwork
screenshots/           Current release screenshots
docs/                  Case study, architecture and validation
```

Tasks are stored on the current device/browser. There are no accounts, cloud sync or reminders in this release. Clearing application storage can remove locally saved data.

## License and credits

TaskFlow contributions © 2026 TaskFlow contributors, licensed under the [MIT License](LICENSE). Upstream: [TodoList App by sikandarmoyaldev](https://github.com/sikandarmoyaldev/todolist-app). Full attribution and third-party notices are retained in [NOTICE.md](NOTICE.md).
