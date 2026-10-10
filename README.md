[🏛️ Back to Main Profile](https://github.com/Humam-Taibeh)

<p align="center">
  <img src="public/favicon.svg" width="88" alt="Rise logo: a line climbing step by step towards the sun" />
</p>

<h1 align="center">Rise</h1>

<p align="center">
  Plan your day, finish your tasks, and build a streak — one step up every day.
</p>

<p align="center">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Auth_%2B_Postgres-3FCF8E?logo=supabase&logoColor=white" />
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-blue.svg" /></a>
</p>

<!-- Live demo: re-add the link once Vercel Deployment Protection is turned off for the production URL.
### 🔗 [Live demo](https://rise-app-three.vercel.app/)
-->

<p align="center">
  <img src="docs/screenshots/dashboard.png" width="100%" alt="Rise dashboard with tasks, statuses and the streak counter" />
</p>

## Features

- **Accounts** — email/password sign-up and sign-in, Google sign-in, and password reset by email (Supabase Auth).
- **Tasks** — create, edit and delete tasks with an emoji, category, priority, time slot and status (in progress, completed, missed). Quick templates for common tasks.
- **Search and filters** — by title, status, category and time slot.
- **Analytics** — totals, completion rate, and breakdowns by category and priority.
- **Daily streak** — completing at least one task a day grows your streak. Once per week a single missed day is forgiven automatically. Four levels unlock as the streak grows.
- **Personalization** — dark and light mode, eight accent colors plus a custom color, three interface sizes, and an English or Arabic greeting and streak hub. Settings are saved to your account and follow you across devices.
- **Export** — download your settings and tasks as JSON.

<p align="center">
  <img src="docs/screenshots/streak-hub.png" width="49%" alt="Streak hub with the 7-day history and weekly recovery" />
  <img src="docs/screenshots/sign-in.png" width="49%" alt="Sign-in page" />
</p>

## Tech stack

| Layer   | Choice                                                                          |
| ------- | ------------------------------------------------------------------------------- |
| UI      | React 18, Tailwind CSS 3, Framer Motion, Lucide icons                           |
| Build   | Vite 6                                                                          |
| Backend | Supabase: Auth and Postgres with Row Level Security                             |
| Quality | ESLint, Vitest, PGlite (in-process Postgres for database tests), GitHub Actions |

## How the data is protected

All data lives in three tables: `tasks`, `user_settings` and `user_profile`. Row Level Security is enabled on each, with a single policy that lets a signed-in user read and write **only their own rows**; anonymous requests see nothing. A trigger creates the settings and profile rows when a user signs up, and `CHECK` constraints reject values the app does not support.

The browser only ever holds the public _anon_ key. Access control is enforced by the database policies, not by the client.

These guarantees are covered by tests that run the real migrations against Postgres and try to read, change, delete and create other users' data — see [`supabase/tests/database.test.js`](supabase/tests/database.test.js).

## Getting started

**Requirements:** Node.js 22.12 or newer, and a [Supabase](https://supabase.com) project.

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from _Project Settings → API_ in Supabase. Without them the app shows setup instructions instead of starting.

3. **Create the database schema** — run the files in [`supabase/migrations`](supabase/migrations) in filename order, either with the [Supabase CLI](https://supabase.com/docs/guides/cli) (`supabase link` then `supabase db push`) or by pasting each file into the Supabase SQL editor.

   If your database was created with the old root-level SQL scripts from earlier versions of this repo, run the same migrations: they rename the old columns and keep your data.

4. **Configure Supabase Auth** (_Authentication → URL Configuration_): add your local and deployed URLs (for example `http://localhost:5173`) to **Redirect URLs** so email confirmation and password-reset links return to the app. To use Google sign-in, enable the Google provider under _Authentication → Providers_.

5. **Run the app**

   ```bash
   npm run dev
   ```

## Scripts

| Command           | What it does                           |
| ----------------- | -------------------------------------- |
| `npm run dev`     | Start the development server           |
| `npm run build`   | Production build into `dist/`          |
| `npm run preview` | Serve the production build locally     |
| `npm run lint`    | ESLint with zero warnings allowed      |
| `npm test`        | Unit tests and database tests (Vitest) |
| `npm run format`  | Format the code with Prettier          |

## Project structure

```
src/
├── features/
│   ├── auth/        sign-in, sign-up and password reset screens
│   ├── dashboard/   main screen and header
│   ├── tasks/       task data hook, cards, dialogs, filters, analytics
│   ├── streak/      streak rules, levels and the streak hub
│   └── settings/    settings hook and dialog
├── components/      shared UI (brand mark, error boundary, background)
├── lib/             Supabase client, dates, colors, storage, logging
├── theme/           dark/light mode and accent color
├── i18n/            English and Arabic strings
└── config/          app-wide defaults
supabase/
├── migrations/      database schema, policies, triggers and constraints
└── tests/           migration and Row Level Security tests
```

## Testing

`npm test` runs:

- **Unit tests** for the streak rules (consecutive days, weekly recovery, week and year boundaries), date handling, task filtering, accent colors, and the mapping between app settings and database columns.
- **Database tests** that apply every migration to an in-process Postgres (PGlite), both on an empty database and on one created by the old schema, and verify Row Level Security, constraints and triggers.

The React components are not covered by automated tests.

## License

[MIT](LICENSE) © Humam Taibeh

[🏛️ Back to Main Profile](https://github.com/Humam-Taibeh)
