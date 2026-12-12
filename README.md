# BIJTO Pvt. Ltd. — Home Tutor Marketplace

Connect Teachers with Students. A Next.js 16 (App Router) marketplace with a
Postgres database, deployable 100% on Vercel.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
```

Locally the database is **PGlite** (WASM Postgres) stored in `data/pglite` —
no install, no credentials needed. The schema is created and the 18 sample
tutors are seeded automatically on first request.

## Deploy on Vercel

1. Import the GitHub repo at vercel.com (Next.js is auto-detected).
2. Create a free Postgres database (Neon, Supabase or Vercel Postgres) and
   copy its connection string.
3. In Vercel → Project → Settings → Environment Variables add:
   - `DATABASE_URL` = your Postgres connection string
   - optional email: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
     (e.g. a free Gmail app password)
4. Deploy. `https://your-project.vercel.app` is ready to share.

The schema and demo data are created automatically on the first request.

## Demo accounts

| Panel | Login | Password | Page |
|---|---|---|---|
| Admin | admin@bijto.com | Admin@12345 | /admin |
| Student | student@bijto.com | Student@123 | /student-dashboard |
| Teacher | priya-sharma@bijto.local | Teacher@123 | /teacher-dashboard |

Change these passwords after the first login.

## Project structure

```
app/(site)/       20 marketing pages (home, tutors, pricing, blog, legal...)
app/(panel)/      admin, teacher and student dashboards
app/api/[...path] the whole JSON API (one catch-all route handler)
lib/api.js        API logic (auth, tutors, leads, bookings, chat, reviews)
lib/db.js         database layer (PGlite locally / Postgres on Vercel) + seeding
lib/site-data.js  categories, cities, tutors, testimonials
lib/enhance.js    page interactions (menus, carousels, filters, forms)
css/style.css     design system (red & white theme)
public/images     all photos and logos
```

## What works

Real signup/login (hashed passwords, httpOnly session cookie), student panel
(post/cancel requirements, multi-tutor proposals with accept/decline, saved
tutors, booking tabs + search, reschedule/cancel/complete, chat inbox,
reviews, notifications, avatar), teacher panel (multi-select subjects/classes/
boards, photo + ID/qualification document upload, filtered enquiries with
proposals, bookings tabs, chat inbox, reviews), admin panel (approve/reject
teachers with document review, edit users + password reset, enable/disable,
booking override, review moderation, contact-message status, audit log,
CSV export). Call & WhatsApp buttons are free deep links (`tel:` / `wa.me`).
Payment is not implemented yet (launch mode is free).
