# KavoraNews

**Independent reporting from the island to the world** — a full-stack editorial news platform and installable Progressive Web App (Android & Windows).

- **Live Website (GitHub Pages):** [https://kavoranews.github.io/](https://kavoranews.github.io/)
- **GitHub Repository:** [https://github.com/KAVORANEWS/KAVORANEWS.github.io](https://github.com/KAVORANEWS/KAVORANEWS.github.io)
- **Demo Editor Login:** `editor@kavoranews.com` / `kavora1234`

---

## Features

- **Editorial Front Page:** Live breaking news wire ticker, lead hero story, Top Shelf panel, Fresh from the Desk stream, Most Read ranking, Section Spotlights, and weekday newsletter brief.
- **Reader Experience:** Formatted long-form articles with reading-progress bar, pull quotes, tags, related stories, interactive reader comment submission, full-text archive search, and section landing pages.
- **Newsroom Dashboard (Sidebar Layout):**
  - **Overview:** Publishing rhythm bar chart, live moderation queue, recently updated stories, section readership breakdown, and newsroom roster.
  - **Stories (CRUD):** Filter by status (`all`, `published`, `draft`, `archived`), instant search, one-click publish/unpublish, rich editor with live card preview, and delete confirmation.
  - **Sections (CRUD):** Create, edit, and remove newsroom beats with custom accent colours.
  - **Comments Desk:** Approve, mark as spam, or delete incoming reader comments.
  - **Reading List:** Save and manage bookmarked stories.
  - **Settings:** Update your byline, change password, or install as an app.
- **Android & Windows PWA:** Includes `manifest.webmanifest`, service worker (`sw.js`), and custom app icon (`K`) for home-screen and desktop installation.

---

## Architecture in This Repository

This repository includes **two seamlessly aligned targets**:

1. **Full-Stack Server (`src/`, Next.js 16 App Router + PostgreSQL + Drizzle ORM):**
   - Server-rendered public pages, `httpOnly` cookie sessions (`scrypt` password hashing), REST API endpoints (`/api/articles`, `/api/categories`, `/api/comments`, `/api/bookmarks`, `/api/profile`, `/api/auth/*`, `/api/health`), and automatic PostgreSQL demo seeding (`src/db/seed.ts`).
2. **GitHub Pages Edition (`pages-site/`, built by `scripts/build-pages.mjs`):**
   - Automatically built and deployed via `.github/workflows/deploy-pages.yml` to GitHub Pages (`https://kavoranews.github.io/`).
   - Provides the complete KavoraNews reader + newsroom dashboard experience client-side with persistent `localStorage` storage and offline PWA shell.

---

## Running the Full-Stack App Locally

### 1. Configure environment
```bash
cp .env.example .env
# Update DATABASE_URL in .env if needed
```

### 2. Install dependencies & push schema
```bash
npm install
npx drizzle-kit push
```

### 3. Start development server
```bash
npm run dev
```

Open `http://localhost:3000`. The database seeds automatically on first load with 6 sections, 15 stories, 14 comments, 4 staff profiles, and saved bookmarks.

### 4. Build the GitHub Pages static bundle locally
```bash
node scripts/build-pages.mjs
# Output written to dist-pages/
```

---

## Installing KavoraNews on Android & Windows

- **Android (Chrome):** Visit [https://kavoranews.github.io/](https://kavoranews.github.io/), tap the `⋮` menu, and select **Install app** / **Add to Home screen**.
- **Windows (Microsoft Edge / Chrome):** Visit the site, click the **App available** install icon in the address bar, and pin **KavoraNews** to Start or your taskbar.
