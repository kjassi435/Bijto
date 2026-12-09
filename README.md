BIJTO PVT LTD — Tutoring Marketplace Website
=============================================
Static website built with pure HTML + CSS + JavaScript. No backend, no build step.

HOW TO VIEW
-----------
Option 1: Double-click any .html file (works in all modern browsers).
Option 2 (recommended): run a local server —
   - Python:  python -m http.server 8000   →  open http://localhost:8000
   - VS Code: install the "Live Server" extension and click "Go Live"
   - Node:    npx serve .

DEPLOYING (pick any — it's a static site)
-----------------------------------------
- Netlify:  drag & drop the folder at app.netlify.com/drop
- Vercel:   import the folder in vercel.com dashboard
- GitHub Pages: push to a repo → Settings → Pages → deploy from branch
- Any hosting (Hostinger/GoDaddy/cPanel): upload all files via File Manager or FTP to public_html

IMPORTANT — CHANGE THESE BEFORE GOING LIVE
------------------------------------------
1. Replace https://www.bijto.com in every file with your real domain
   (search & replace "www.bijto.com" across all .html files + sitemap.xml)
2. Confirm email addresses: hello@bijto.com / tutors@bijto.com / billing@bijto.com
   (phone +91 99977 37032 and the Budaun, UP address are already updated)
3. Add real social media URLs (facebook.com/bijto etc. are placeholders)
4. Add the real Grievance Officer name in privacy-policy.html (currently only the role is mentioned)
5. Update statistics (tutor/student counts) once you have real numbers
6. Submit sitemap.xml to Google Search Console after domain is live

HOW THE SITE WORKS
------------------
- 20 pages: home, find tutors (with live filters), categories, category detail
  (dynamic via ?cat= & ?sub= URL params), tutor profile (dynamic via ?id=),
  become-a-tutor, student register, login, pricing, how-it-works, about,
  contact, faq, blog, blog-details, 4 policy pages, 404.
- All tutor/category/city/testimonial data lives in js/data.js — edit that
  ONE file to change listings everywhere (add real tutors there).
- Forms are demo-only (no backend): they validate and show a success toast.
  To go live with real submissions, connect Formspree/Google Forms or your API.
- SEO: unique titles, meta descriptions, canonical, Open Graph, JSON-LD
  (Organization, WebSite, FAQPage), robots.txt and sitemap.xml included.
- Images: photos are in images/ (AI-generated tutor portraits + licensed-style
  stock scenes, optimized for web). Replace with real team/tutor photos anytime.
- The launch-offer pricing (students free; tutors pay a simple ₹99/month
  subscription after launch — free during launch, no per-lead charges,
  0% commission) is built into the homepage, pricing page,
  become-a-tutor page and policy pages.

TECH
----
- css/style.css — single design system (red & white theme)
- js/main.js — nav, drawer, carousels, counters, filters, renderers, toasts
- No frameworks on the frontend, loads fast on mobile.

BACKEND + PANELS (NEW)
-----------------------
Run the real app (website + database + panels) with ONE command:
    python3 server.py
    -> open http://127.0.0.1:8000
(server.py = Python stdlib only + SQLite file bijto.db, auto-created.
No pip installs needed. Delete bijto.db to reset all data.)

Demo accounts (change passwords after first login!):
- Admin:    admin@bijto.com          / Admin@12345     -> admin.html
- Student:  student@bijto.com        / Student@123     -> student-dashboard.html
- Teachers: priya-sharma@bijto.local / Teacher@123     -> teacher-dashboard.html
            (all 18 sample tutors from js/data.js are seeded this way)

Working features: real signup/login (hashed passwords, session cookie),
student panel (post requirements, bookings, reschedule/cancel, chat,
reviews, notifications), teacher panel (profile edit, free leads —
accept/pass, bookings calendar, chat, reviews), admin panel (approve/
reject teachers, enable/disable users, all leads/bookings/reviews,
delete reviews, contact messages), in-app chat per booking, class
booking with date/time, reviews after completed class only.
Call / WhatsApp buttons are 100% free deep links (tel: and wa.me) —
no SMS/WhatsApp API is used. Payment is intentionally NOT implemented
yet (keep it free/launch mode). Email notifications are ON only if you
set BIJTO_SMTP_HOST / BIJTO_SMTP_PORT / BIJTO_SMTP_USER / BIJTO_SMTP_PASS
(free Gmail SMTP with an app password also works); otherwise
notifications appear inside the dashboards only.
NOTE: python3 -m http.server serves files only (old demo mode) — use
server.py for the working panels/database. On file:// the site falls
back to the static demo data in js/data.js.
