# Publishing TaskFlow

The repository root is the folder containing package.json, README.md and LICENSE. Upload its contents, rather than the enclosing download folder.

## Suggested repository details

- Name: taskflow
- Description: Offline productivity app built with React Native and Expo, featuring task management, progress analytics and dark mode.
- Topics: react-native, expo, typescript, productivity, task-manager, offline-first
- License: MIT

## Included credits

The project uses the collective credit “TaskFlow contributors” for new work. LICENSE provides the MIT terms. NOTICE.md records upstream attribution and links to dependency notices. Keep these files when sharing the source. No personal author name or GitHub account has been assumed.

## Upload

Create an empty GitHub repository, then upload the source files and folders from the prepared portfolio ZIP. Include dotfiles such as .gitignore and the pnpm lockfile. The ZIP excludes dependencies, local Expo state and generated builds.

For Git from this folder, initialize a repository, stage the files and inspect the staged list before committing. Add your own GitHub remote and push when ready. Never stage credentials or local environment files. The app does not require environment secrets to run.

## Validation

Run `pnpm test` and `pnpm typecheck`. The screenshot gallery contains both desktop and phone-sized web previews; these are labeled separately from native device captures. Existing validation details and device-testing limits are recorded in [VALIDATION.md](VALIDATION.md).

No remote repository has been created or published as part of this preparation.
