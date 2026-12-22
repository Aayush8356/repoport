# Aayush Gupta — Portfolio

A personal portfolio for Aayush Gupta, frontend developer (React / Next.js), with a password-protected content studio at `/admin`.

The design is editorial rather than template-like: warm paper tones, a type-specimen hero card, custom SVG project covers, and plain, readable CSS.

## Quick start

```bash
npm install
npm run dev
```

- Portfolio: http://localhost:3000
- Admin: http://localhost:3000/admin
- Local admin password: `aayush-admin` — change it in `.env.local` (`ADMIN_PASSWORD=...`) and restart the dev server.

## What's included

- **Hero** — editable headline and summary, availability line, résumé preview dialog + PDF download.
- **Selected work** — featured project, grid layout, custom covers (or upload your own), live/source links.
- **About** — portrait (or initials fallback), quick facts, editable paragraphs and working principles.
- **Experience & toolkit** — roles with highlights and stack, plus grouped skills.
- **Contact** — email and social links, plus a working contact form with a honeypot field. Messages are stored locally and appear in the admin **Inbox**.
- **Admin (`/admin`)** — edit every section, reorder/delete entries, add projects, upload a résumé PDF and images, read/reply to/delete messages. Save writes `data/content.json` and the public site updates immediately.
- **Responsive** — designed for desktop, tablet and mobile; respects `prefers-reduced-motion`.
- **Accessible basics** — semantic sections, skip link, focus styles, labelled fields, keyboard-friendly mobile menu and résumé dialog.

The starter content (company, projects, skills) was filled in from `~/Documents/aayush_gupta.pdf`. Adjust anything from the admin panel.

## How content works

| File | Purpose |
| --- | --- |
| `data/content.json` | All public site copy and projects. Pretty-printed and human-editable. |
| `data/messages.json` | Contact form submissions shown in the admin Inbox. |
| `public/uploads/` | Résumé PDFs and images uploaded from the admin panel. |
| `public/aayush_gupta_resume.pdf` | The live résumé PDF (replace/upload a new one from **Profile & hero**). |
| `public/projects/*.svg` | Starter project artwork. Replace with screenshots or your own covers in the admin panel. |

Saving in admin calls `PUT /api/content`. The payload is validated with Zod (`lib/schema.ts`) before being written atomically. Pages read from disk at request time (`force-dynamic`), so no rebuild is needed after editing.

### Admin authentication

- Password: `ADMIN_PASSWORD` in `.env.local` (copy `.env.example` for a fresh setup).
- Login sets a signed, `httpOnly` cookie valid for 7 days. Changing the password invalidates existing sessions.
- `middleware.ts` redirects logged-out visitors away from `/admin`; pages and API routes verify the signed cookie themselves.

### Contact form

`POST /api/messages` is public (used by the contact form). Reading, updating and deleting messages requires admin auth. Messages stay on your server until you delete them from the Inbox.

## Replace the résumé

1. Open **Admin → Profile & hero → Résumé**.
2. Upload a PDF and press **Save changes**.

Or drop a PDF into `public/` and point the “Résumé URL” field at it. Uploaded files use cache-busting names, so updated PDFs show up in the preview dialog right away.

## Verify UI changes

```bash
npm run test:ui
```

This Playwright check:

- starts a dev server if one isn't already running on port 3000;
- opens the public site at desktop (1440×900) and mobile (390×844), checks overflow/console errors, and screenshots every section;
- tests the mobile menu, résumé preview dialog and contact form;
- logs into `/admin`, tests wrong-password handling, edits content, adds/deletes a project, uploads an image and résumé, checks that changes appear on the public site, and exercises the inbox;
- checks the mobile admin layout;
- saves screenshots to `screenshots/` and restores `data/content.json`, `data/messages.json` and uploads when done.

It uses your installed Chrome if available, otherwise Playwright's bundled Chromium. First-time setup if needed: `npx playwright install chromium`.

## Project structure

```text
app/
  page.tsx               Public portfolio page
  layout.tsx             Fonts, metadata, global CSS
  globals.css            All public site styles
  icon.svg               Favicon
  admin/
    page.tsx             Auth check → dashboard
    login/page.tsx       Admin login screen
    layout.tsx           Admin metadata + CSS
    admin.css            Admin-only styles
  api/
    auth/login|logout    Session endpoints
    content/             Authenticated read/save of site content
    upload/              Authenticated résumé/image uploads
    messages/            Public POST, admin GET/PATCH/DELETE
components/
  Header, Hero, Marquee, Work, About, Experience, Contact,
  ContactForm, Footer, ResumeDialog, Icons
  admin/                 Dashboard + one editor per section
lib/
  schema.ts              Content/message shapes + Zod validation
  content.ts             JSON read/write helpers (server-only)
  auth.ts                Password check + signed session cookie
  utils.ts               Small shared helpers
data/
  content.json           Site content
  messages.json          Contact messages
```

## Deployment notes

This build is intentionally simple, file-backed and server-rendered. The admin panel needs a **persistent, writable filesystem**:

- Works well on a VPS, Docker, Render/Railway/Fly with a persistent volume.
- **Vercel's serverless filesystem is read-only/ephemeral** — admin saves and uploads won't persist. Before deploying there, replace the storage helpers in `lib/content.ts` and `app/api/upload/route.ts` with a database/KV and blob storage (e.g. Supabase/Postgres + S3/Vercel Blob). The UI and API contracts can stay the same.
- Set a strong `ADMIN_PASSWORD` in the host's environment variables.
- Production cookies are marked `Secure`, so serve the site over HTTPS.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run test:ui` | Playwright UI + admin workflow check |
