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
2. Update contact details: phone +91 98765 43210, emails hello@bijto.com /
   tutors@bijto.com / billing@bijto.com and the New Delhi office address
3. Add real social media URLs (facebook.com/bijto etc. are placeholders)
4. Update the Grievance Officer name in privacy-policy.html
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
- The launch-offer pricing (per-lead model: students free, tutors pay
  ₹29-₹79 per accepted lead after launch, 0% commission) is built into the
  homepage, pricing page, become-a-tutor page and policy pages.

TECH
----
- css/style.css — single design system (red & white theme)
- js/main.js — nav, drawer, carousels, counters, filters, renderers, toasts
- No frameworks, no dependencies, loads fast on mobile.
