<div align="center">

<img src="docs/icon.png" alt="Dev Pocket icon" width="120" height="120" />

# 🧑‍💻 Dev Pocket

**58 offline developer cheat sheets: code examples, outputs and common mistakes.**

![Expo](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo&logoColor=white) ![React Native](https://img.shields.io/badge/React_Native-0.88.1-61DAFB?logo=react&logoColor=black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white) ![Offline](https://img.shields.io/badge/100%25-offline-2ea44f) ![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-lightgrey)

</div>

---

Dev Pocket is a fast, fully offline cheat-sheet library for software developers. Each of its 58 topics across 14 categories gives you a short explanation, a syntax-highlighted code example, the output it produces, the common mistakes to avoid and related topics to read next. Handy for a quick refresher before an interview, on a commute or anywhere without a connection.

<table>
  <tr>
    <td align="center" width="25%"><img src="docs/screenshots/1-home.png" alt="Home" width="220"/><br/><sub><b>Home</b></sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/2-category.png" alt="Category" width="220"/><br/><sub><b>Category</b></sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/3-topic.png" alt="Topic" width="220"/><br/><sub><b>Topic</b></sub></td>
    <td align="center" width="25%"><img src="docs/screenshots/4-topic-code.png" alt="Topic Code" width="220"/><br/><sub><b>Topic Code</b></sub></td>
  </tr>
</table>

## ✨ Highlights

- 14 categories: JavaScript, TypeScript, React, React Native, Git, Linux, SQL, HTTP, REST API concepts, Design Patterns, System Design, Docker, CSS and Regex
- Every topic includes an explanation, a code example, its expected output, common mistakes and related topics
- Syntax-highlighted code with line numbers, wrapping or horizontal scrolling for long lines and one-tap copy
- JavaScript, TypeScript and regex examples were run before release and their stated outputs checked
- Search across titles, explanations, code and mistakes, with scope options (everything, titles only or code only) and a language filter
- Ranked results with a highlighted snippet showing where the match was found
- Topic of the day and "continue reading" on the home screen
- Bookmark topics and see the last 20 you viewed

## 🔒 Privacy first

- **No account, no sign-up.** Open the app and start.
- **No internet required.** Everything is stored and computed on the device.
- **No ads, no trackers, no analytics.**
- Privacy policy: <https://mostafa-sultan7.github.io/apps-privacy/com.mostafasultan.devpocket/>

## Screens

1. **Home:** search shortcut, topic of the day, "continue reading" (recently viewed), category grid.
2. **Categories:** JavaScript, TypeScript, React, React Native, Git, Linux, SQL, HTTP, REST API concepts, Design Patterns, System Design, Docker, CSS, Regex. Each opens a topic list.
3. **Content details:** title, language badge, explanation, **syntax-highlighted code block** (line numbers, horizontal scrolling or wrapping for long lines, one-tap copy), expected output, common mistakes, related topics, previous and next in the category, bookmark and share as text.
4. **Search:** across titles, explanations, code and mistakes; scope (everything, titles only, code only); **filter by language**; ranked results with a highlighted snippet showing where the match was.
5. **Favorites:** bookmarked topics and recently viewed topics (last 20), both clearable.
6. **Settings:** theme, code font size, line wrapping, line numbers (with a live preview).

## Content accuracy

Content lives in `src/data/topics/*.json` (one file per category) and `src/data/categories.json`. Before shipping:

- **Every JavaScript and regex example was executed in Node** and its console output compared with the stated output. All match exactly.
- **Every TypeScript example was transpiled and executed** (all outputs match) and **type-checked with `strict` and `noUncheckedIndexedAccess`** (no errors).
- The unit tests enforce content integrity: unique ids, valid categories, at least three topics per category, every related topic exists, and required fields are present.

There is no online code execution and no backend. Examples are shown with their known output.

## Storage

| Data | Where |
| --- | --- |
| Topics and categories | Static JSON bundled with the app |
| Bookmarks, recently viewed, code display preferences, theme, onboarding flag | AsyncStorage |

This app doesn't use SQLite, so `expo-sqlite` was removed.

## Architecture notes

- `src/features/content.ts`: typed content index, lookups, related topics, neighbours, topic of the day.
- `src/features/search.ts`: multi-term search (every term must match), weighted by field (title > code > explanation > mistakes), case and accent insensitive, with snippets.
- `src/features/highlight.ts`: a small, dependency-free tokenizer for JS/TS/TSX, Bash, SQL, HTTP, Dockerfile, CSS and YAML (comments, strings, numbers, keywords, function calls, types, operators). Concatenating its tokens always reproduces the original code exactly (tested on every topic).

## Tests

`src/features/__tests__/devpocket.test.ts` covers content integrity, navigation, search ranking, scope and language filters, case insensitivity, the highlighter's lossless round-trip on all 58 examples, token classification and line splitting.

## Native permissions

None. Copy uses the clipboard; share uses the system share sheet.

## Getting started

Requirements: Node.js 20+ and npm. For a phone, install **Expo Go** or build a development client (see below).

```bash
npm install
npm start            # starts the Expo dev server; press a (Android) or i (iOS)
```

Useful scripts:

| Command | What it does |
| --- | --- |
| `npm start` | Start the Metro dev server |
| `npm run android` / `npm run ios` | Start and open on a device or emulator |
| `npm run typecheck` | `tsc --noEmit` with strict mode |
| `npm test` | Run the Jest unit tests |

### Production builds

The project uses Continuous Native Generation (no committed `ios/` or `android/` folders).

```bash
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest build --platform ios --profile production
# or build locally (requires Android Studio / Xcode):
npx expo run:android --variant release
npx expo run:ios --configuration Release
```

Run `npx eas-cli@latest build:configure` once to create `eas.json`. The bundle identifiers in `app.json` (`com.offline.*`) are placeholders, so change them to your own before publishing.

## Offline guarantee

- No backend, no accounts, no analytics, no network requests anywhere in the code.
- All data lives on the device (SQLite and/or AsyncStorage). Static content ships as JSON in `src/data/`.
- Exports go through the operating system's share sheet; the app itself never uploads anything.
- The test for this: put the device in airplane mode and use the app normally.

## Architecture

```
src/
  app/            Expo Router screens (file-based routes). Only UI + wiring.
  components/
    ui/           Design-system kit: Text, Card, Button, fields, pickers, charts, onboarding…
    AppProviders  Safe area, theme, navigation theme, status bar
  hooks/          React hooks (data loading on focus, persisted preferences, settings)
  services/       Side-effects: notifications, sharing/export, domain services
  db/             SQLite schema, versioned migrations (PRAGMA user_version) and repositories
  features/       Pure business logic (no React, no I/O) + unit tests
  lib/            Pure utilities: money (integer minor units), dates (timezone-safe day keys), CSV, ids, validation
  types/          Domain models
  constants/      App identity, icon sets and other constants
  data/           Static JSON content
  theme/          Design tokens (colors for light/dark, spacing, radius, typography) and ThemeProvider
```

Principles:

- **Business logic is pure and tested.** Screens call repositories/services; calculations live in `src/features` and `src/lib`.
- **Money is stored as integers** in minor units (cents) and formatted only for display.
- **Dates are local calendar days** (`YYYY-MM-DD`). Day arithmetic happens in UTC on those keys, so daylight-saving changes and time zones never shift a day.
- **Light and dark mode** follow the system by default and can be overridden in Settings.
- **Accessibility:** every interactive element has a role and label; touch targets are at least 44pt; charts carry text descriptions.

## Shared dependencies

| Package | Why |
| --- | --- |
| `expo`, `react`, `react-native` | Runtime |
| `expo-router`, `react-native-screens`, `react-native-safe-area-context`, `react-native-gesture-handler` | Navigation |
| `expo-sqlite` | Structured local database |
| `@react-native-async-storage/async-storage` | Small preferences (theme, currency, onboarding flag) |
| `expo-notifications` | Local (on-device) scheduled notifications. No push service is used |
| `expo-file-system`, `expo-sharing` | Writing export files and opening the share sheet |
| `react-native-svg` | Charts and rings |
| `@expo/vector-icons` | Icons |
| `expo-haptics` | Subtle tap feedback |
| `expo-clipboard` | Copy to clipboard |
| `expo-status-bar`, `expo-constants`, `expo-linking`, `expo-font`, `expo-splash-screen` | Standard Expo app plumbing |
| `jest`, `babel-jest`, `@types/jest` (dev) | Unit tests |

Packages an app doesn't use have been removed from its `package.json`.

## Verification performed

- `npm run typecheck`: passes with `strict` and `noUncheckedIndexedAccess`
- `npm test`: all suites pass
- `npx expo export --platform android`: bundles successfully with networking disabled (`EXPO_OFFLINE=1`)
- Screens were rendered and exercised in a headless browser (light and dark) to check for runtime errors.

---

<div align="center">

**Dev Pocket** v1.0.0 · `com.mostafasultan.devpocket` · Built with Expo + React Native + TypeScript

Made by [Mostafa Sultan](https://github.com/mostafa-sultan7)

</div>
