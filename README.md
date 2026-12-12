# Dev Pocket

Dev Pocket is a collection of offline cheat sheets for developers: 58 topics across JavaScript, TypeScript, React, Git, Linux, SQL, Docker, Regex and more. Each topic has a short explanation, a code example with its output, and common mistakes. I mostly use it for quick refreshers before interviews.

<p align="center">
  <img src="docs/screenshots/1-home.png" width="200" alt="Home" />
  <img src="docs/screenshots/2-category.png" width="200" alt="Category" />
  <img src="docs/screenshots/3-topic.png" width="200" alt="Topic" />
  <img src="docs/screenshots/4-topic-code.png" width="200" alt="Topic code" />
</p>

## Features

- 14 categories, 58 topics
- Syntax-highlighted code with line numbers and copy button
- Search in titles, explanations and code, with a language filter
- Topic of the day and "continue reading"
- Bookmarks and recently viewed
- Adjustable code font size and line wrapping

It works fully offline. No account, no ads, no analytics, and nothing gets uploaded anywhere.

## Running it

You need Node 20+.

```bash
npm install
npx expo start
```

Then press `a` to open it on an Android emulator, or scan the QR code with Expo Go.

To run the tests:

```bash
npm test
npm run typecheck
```

For a release build: `npx expo prebuild` and then `npx expo run:android --variant release`, or use EAS Build.

## Built with

Expo + React Native, TypeScript, Expo Router.

```
src/
  app/         screens (Expo Router)
  components/  UI components
  features/    business logic + tests
  lib/         helpers (money, dates, ...)
  data/        static JSON content
```

## A few notes

- All content is in `src/data/topics/*.json`. Adding a topic is just adding an entry there.
- The JS, TS and regex examples were actually run and the outputs shown in the app were checked against the real output.

## Privacy

Privacy policy: https://mostafa-sultan7.github.io/apps-privacy/com.mostafasultan.devpocket/
