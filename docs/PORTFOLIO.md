# TaskFlow — portfolio case study

## Project overview

TaskFlow is an offline productivity application for Android, iPhone and the web. It combines clear task organization, local persistence and progress analytics with original purple-and-lavender branding.

**Project type:** UI/UX redesign and feature development on an open-source React Native/Expo foundation.
**Current release:** 1.1.0.
**Focus:** mobile usability, responsive interfaces, reliable local data and maintainable application logic.

## The product

People need to capture a task quickly, identify what matters next and see what they have completed. TaskFlow puts those actions into a single workspace with categories, priorities, due dates and a focused task editor.

The interface adapts from phone bottom navigation to a desktop workspace sidebar. A fixed save footer keeps the primary task action accessible on compact screens, while the form fields scroll independently. Light/dark appearance, labeled controls, generous touch targets and reduced-motion support help make the interface comfortable to use.

## Work demonstrated

- Original visual identity, SVG logo, onboarding illustration and launcher artwork
- Responsive dashboard, task editor, categories, statistics and settings
- Validated task fields and composable search/filter controls
- Offline task and preference persistence with storage failure feedback
- Serialized task writes to prevent rapid actions from losing changes
- Date-only due dates using the local calendar
- Analytics based on actual task completion timestamps
- Expo Go compatibility, strict TypeScript checks and regression testing

## Engineering choices

React hooks and a small service layer keep task behavior separate from presentation. AsyncStorage provides persistence without a backend. React Native styles and Animated handle the interface without a separate styling runtime. Analytics are derived from saved tasks rather than maintained as a second copy of state.

The UI updates after successful storage writes. Invalid data and storage errors stay visible so a failed operation is not presented as successful. The task editor keeps save/error actions outside the scrolling fields.

## Portfolio description

> TaskFlow is a mobile-first productivity app built with React Native, Expo and TypeScript. It offers offline task management, priorities, due dates, categories, search and progress analytics in a responsive purple-and-lavender interface. The project demonstrates UI/UX design, reliable local persistence and cross-platform application development.

## Preview

See the [current screenshot gallery](../screenshots/README.md) and [run instructions](../README.md). The screenshots use generic sample tasks; they do not represent real customer data or usage metrics.

## Scope and credit

This release is an independently redesigned and extended version of the credited open-source foundation. Attribution is retained in [the project notices](../NOTICE.md). It is not presented as a wholly original codebase, an app-store publication or a production service with real users.
