<a name="top"></a>

<div align="center">

<img src="public/favicon.svg" width="96" alt="Rise logo">

# Rise

**Plan your day, finish your tasks, and build a streak.**

[![Back to profile](https://img.shields.io/badge/%E2%86%90%20Profile-24292f?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Humam-Taibeh)
[![Live demo](https://img.shields.io/badge/Live%20demo-2ea44f?style=for-the-badge)](https://rise-pied-theta.vercel.app/)
[![Quick start](https://img.shields.io/badge/Quick%20start-0969da?style=for-the-badge)](#getting-started)
[![Report a bug](https://img.shields.io/badge/Report%20a%20bug-b35900?style=for-the-badge)](https://github.com/Humam-Taibeh/Rise/issues/new/choose)

[![CI](https://github.com/Humam-Taibeh/Rise/actions/workflows/ci.yml/badge.svg)](https://github.com/Humam-Taibeh/Rise/actions/workflows/ci.yml)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS 3](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%2B_Firestore-FFCA28?logo=firebase&logoColor=black)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

</div>

## Screenshots

<table>
<tr>
<td align="center" valign="top" width="33%"><img src="docs/screenshots/dashboard.png" alt="Dashboard: tasks, statuses and the streak counter" width="100%"><br><sub>Dashboard: tasks, statuses and the streak counter</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/screenshots/streak-hub.png" alt="Streak hub with 7-day history" width="100%"><br><sub>Streak hub with 7-day history</sub></td>
<td align="center" valign="top" width="33%"><img src="docs/screenshots/sign-in.png" alt="Sign in and sign up" width="100%"><br><sub>Sign in and sign up</sub></td>
</tr>
</table>

## Overview

Rise is a personal task manager that rewards consistency: plan your day, finish your tasks, and build a streak, one step up every day. Each account sees only its own data.

## Features

- **Accounts** — sign up and sign in with email and password or with Google, and reset a forgotten password by email (Firebase Authentication).
- **Tasks** — create, edit and delete tasks with an emoji, category, priority, time slot and status (in progress, completed, missed). Quick templates for common tasks.
- **Search and filters** — by title, status, category and time slot.
- **Analytics** — totals, completion rate, and breakdowns by category and priority.
- **Daily streak** — completing at least one task a day grows your streak. Once per week a single missed day is forgiven automatically. Four levels unlock as the streak grows.
- **Personalization** — dark and light mode, eight accent colors plus a custom color, three interface sizes, and an English or Arabic greeting and streak hub. Settings are saved to your account and follow you across devices.
- **Export** — download your settings and tasks as JSON.

## Tech stack

| Layer   | Choice                                                                   |
| ------- | ------------------------------------------------------------------------ |
| UI      | React 18, Tailwind CSS 3, Framer Motion, Lucide icons                    |
| Build   | Vite 6                                                                   |
| Backend | Firebase Authentication and Cloud Firestore, protected by security rules |
| Quality | ESLint, Prettier, Vitest, Firebase Emulator Suite, GitHub Actions        |

## Getting started

**Requirements:** Node.js 22.12 or newer. Java 21 or newer is needed only for the Firebase emulators (`npm run dev:local` and `npm run test:rules`).

```bash
npm install
```

### Try it locally without a Firebase project

```bash
npm run dev:local
```

This starts local Firebase emulators and the app at http://localhost:5173. Sign up with any email and password; the emulator UI at http://localhost:4000 shows the stored data. Everything is discarded when you stop it.

### Connect a real Firebase project

1. In the [Firebase console](https://console.firebase.google.com), create a project.
2. **Authentication → Sign-in method:** enable **Email/Password** and **Google**.
3. **Firestore Database:** create a database (production mode).
4. **Firestore → Rules:** replace the rules with the contents of [`firestore.rules`](firestore.rules) and publish. (Or, with the Firebase CLI: `npx firebase deploy --only firestore:rules --project <your-project-id>`.)
5. **Project settings → General → Your apps:** add a Web app and copy its config.
6. Create your `.env`:

   ```bash
   cp .env.example .env
   ```

   and fill in the four `VITE_FIREBASE_*` values.

7. Run the app:

   ```bash
   npm run dev
   ```

### Deploy to Vercel

1. Import the GitHub repository in Vercel (the Vite preset is detected automatically).
2. Under **Settings → Environment Variables**, add the four `VITE_FIREBASE_*` values from your `.env`, then redeploy.
3. In Firebase, **Authentication → Settings → Authorized domains**, add your Vercel domain so Google sign-in works there.

### Scripts

| Command              | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `npm run dev`        | Start the app against the Firebase project in `.env` |
| `npm run dev:local`  | Start the app against local Firebase emulators       |
| `npm run build`      | Production build into `dist/`                        |
| `npm run preview`    | Serve the production build locally                   |
| `npm run lint`       | ESLint with zero warnings allowed                    |
| `npm test`           | Unit tests                                           |
| `npm run test:rules` | Firestore security-rules tests (starts the emulator) |
| `npm run test:all`   | Both of the above                                    |
| `npm run format`     | Format the code with Prettier                        |

## Project structure

```
src/
├── features/
│   ├── auth/        sign-in, sign-up and password reset
│   ├── dashboard/   main screen and header
│   ├── tasks/       task data hook, cards, dialogs, filters, analytics
│   ├── streak/      streak rules, levels and the streak hub
│   └── settings/    settings hook and dialog
├── components/      shared UI (brand mark, error boundary, background)
├── lib/             Firebase setup, dates, colors, storage, logging
├── theme/           dark/light mode and accent color
├── i18n/            English and Arabic strings
└── config/          app-wide defaults
tests/               Firestore security-rules tests
firestore.rules      database access rules
firebase.json        Firebase CLI and emulator configuration
```

## Testing

- `npm test` — unit tests for the streak rules (consecutive days, weekly recovery, week and year boundaries), date handling, task filtering, accent colors, settings storage and auth error messages. They also check that the values the app writes match the ones `firestore.rules` accepts.
- `npm run test:rules` — runs the security rules in the Firestore emulator and verifies that users cannot access each other's data and that invalid writes are rejected.

The React components are not covered by automated tests.

## Security and privacy

Each user's data lives under `users/{uid}`: one document with their settings and streak, and a `tasks` subcollection. The [Firestore security rules](firestore.rules) allow a signed-in user to read and write **only their own documents**, deny everything to signed-out visitors, and validate every write (allowed values, field names, text lengths, server timestamps).

The Firebase web config in `.env` identifies the project and is safe to ship to the browser; access is enforced by the rules, not by keeping the config secret.

The rules are covered by tests that run against the Firestore emulator and try to read, change, delete and create other users' data — see [`tests/firestore.rules.test.js`](tests/firestore.rules.test.js).

## How it was built

**AI coding tools wrote almost all of the code in this project.** I decide what to build, direct
the tools with requirements and prompts, and refine the result. I am a third-year Artificial
Intelligence student, still building my own programming fundamentals.

## License and legal

Code: [MIT](LICENSE) © Humam Taibeh.

| Document                              | What it covers                          |
| ------------------------------------- | --------------------------------------- |
| [License](LICENSE)                    | What you may do with the code           |
| [Disclaimer](DISCLAIMER.md)           | Limits, risks and your responsibility   |
| [Security](SECURITY.md)               | How to report a vulnerability privately |
| [Contributing](CONTRIBUTING.md)       | How to propose a change                 |
| [Code Of Conduct](CODE_OF_CONDUCT.md) | Expected behaviour                      |
| [Changelog](CHANGELOG.md)             | What changed                            |

---

<div align="center">

[![Back to top](https://img.shields.io/badge/%E2%86%91%20Back%20to%20top-57606a?style=for-the-badge)](#top)
[![Back to profile](https://img.shields.io/badge/%E2%86%90%20Profile-24292f?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Humam-Taibeh)

</div>
